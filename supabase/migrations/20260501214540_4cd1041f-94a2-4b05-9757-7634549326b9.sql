-- Phase 4: Analytics rollups + RPCs

-- 1. Daily rollup table (pre-aggregated, for fast historical charts)
CREATE TABLE IF NOT EXISTS public.analytics_daily (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  day DATE NOT NULL,
  workspace TEXT NOT NULL, -- 'brands' | 'encounter' | 'editions' | 'global'
  brand TEXT, -- 'nova' | 'ltm' | 'xforce' | NULL
  pageviews INTEGER NOT NULL DEFAULT 0,
  unique_visitors INTEGER NOT NULL DEFAULT 0,
  sessions INTEGER NOT NULL DEFAULT 0,
  new_contacts INTEGER NOT NULL DEFAULT 0,
  messages_sent INTEGER NOT NULL DEFAULT 0,
  messages_opened INTEGER NOT NULL DEFAULT 0,
  messages_clicked INTEGER NOT NULL DEFAULT 0,
  revenue NUMERIC NOT NULL DEFAULT 0,
  orders_count INTEGER NOT NULL DEFAULT 0,
  tickets_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (day, workspace, brand)
);

CREATE INDEX IF NOT EXISTS idx_analytics_daily_day ON public.analytics_daily(day DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_daily_workspace ON public.analytics_daily(workspace, day DESC);

ALTER TABLE public.analytics_daily ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read analytics_daily"
ON public.analytics_daily FOR SELECT TO authenticated
USING (
  is_master_admin(auth.uid())
  OR has_workspace_access(auth.uid(), 'brands')
  OR has_workspace_access(auth.uid(), 'encounter')
  OR has_workspace_access(auth.uid(), 'editions')
);

CREATE POLICY "Master admins can manage analytics_daily"
ON public.analytics_daily FOR ALL TO authenticated
USING (is_master_admin(auth.uid()))
WITH CHECK (is_master_admin(auth.uid()));

CREATE TRIGGER trg_analytics_daily_updated
BEFORE UPDATE ON public.analytics_daily
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Useful indexes on existing tables for live queries
CREATE INDEX IF NOT EXISTS idx_pv_occurred_at ON public.crm_pageviews(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_pv_path ON public.crm_pageviews(path);
CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON public.crm_contacts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_workspace_created ON public.crm_messages(workspace, created_at DESC);

-- 2. RPC: traffic stats over a window (live data)
CREATE OR REPLACE FUNCTION public.analytics_traffic(
  _from TIMESTAMPTZ,
  _to TIMESTAMPTZ,
  _workspace TEXT DEFAULT NULL
)
RETURNS TABLE (
  pageviews BIGINT,
  unique_visitors BIGINT,
  sessions BIGINT,
  identified_visitors BIGINT
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    COUNT(*)::BIGINT,
    COUNT(DISTINCT anonymous_id)::BIGINT,
    COUNT(DISTINCT session_id)::BIGINT,
    COUNT(DISTINCT contact_id) FILTER (WHERE contact_id IS NOT NULL)::BIGINT
  FROM public.crm_pageviews
  WHERE occurred_at >= _from AND occurred_at < _to
    AND (
      _workspace IS NULL
      OR (_workspace = 'editions' AND path LIKE '/editions%')
      OR (_workspace = 'encounter' AND path LIKE '/encounter%')
      OR (_workspace = 'brands' AND (path = '/' OR path LIKE '/trinity%' OR path LIKE '/nova%' OR path LIKE '/ltm%' OR path LIKE '/xforce%'))
    );
$$;

-- 3. RPC: traffic time series (daily buckets)
CREATE OR REPLACE FUNCTION public.analytics_traffic_series(
  _from TIMESTAMPTZ,
  _to TIMESTAMPTZ,
  _workspace TEXT DEFAULT NULL
)
RETURNS TABLE (
  day DATE,
  pageviews BIGINT,
  unique_visitors BIGINT,
  sessions BIGINT
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    occurred_at::DATE AS day,
    COUNT(*)::BIGINT,
    COUNT(DISTINCT anonymous_id)::BIGINT,
    COUNT(DISTINCT session_id)::BIGINT
  FROM public.crm_pageviews
  WHERE occurred_at >= _from AND occurred_at < _to
    AND (
      _workspace IS NULL
      OR (_workspace = 'editions' AND path LIKE '/editions%')
      OR (_workspace = 'encounter' AND path LIKE '/encounter%')
      OR (_workspace = 'brands' AND (path = '/' OR path LIKE '/trinity%' OR path LIKE '/nova%' OR path LIKE '/ltm%' OR path LIKE '/xforce%'))
    )
  GROUP BY occurred_at::DATE
  ORDER BY day;
$$;

-- 4. RPC: top pages
CREATE OR REPLACE FUNCTION public.analytics_top_pages(
  _from TIMESTAMPTZ,
  _to TIMESTAMPTZ,
  _limit INTEGER DEFAULT 10,
  _workspace TEXT DEFAULT NULL
)
RETURNS TABLE (path TEXT, views BIGINT, visitors BIGINT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT path, COUNT(*)::BIGINT, COUNT(DISTINCT anonymous_id)::BIGINT
  FROM public.crm_pageviews
  WHERE occurred_at >= _from AND occurred_at < _to
    AND (
      _workspace IS NULL
      OR (_workspace = 'editions' AND path LIKE '/editions%')
      OR (_workspace = 'encounter' AND path LIKE '/encounter%')
      OR (_workspace = 'brands' AND (path = '/' OR path LIKE '/trinity%' OR path LIKE '/nova%' OR path LIKE '/ltm%' OR path LIKE '/xforce%'))
    )
  GROUP BY path
  ORDER BY 2 DESC
  LIMIT _limit;
$$;

-- 5. RPC: traffic sources (referrers + UTM)
CREATE OR REPLACE FUNCTION public.analytics_sources(
  _from TIMESTAMPTZ,
  _to TIMESTAMPTZ,
  _limit INTEGER DEFAULT 10
)
RETURNS TABLE (source TEXT, kind TEXT, visits BIGINT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    COALESCE(NULLIF(utm_source, ''), CASE WHEN referrer IS NULL OR referrer = '' THEN 'direct' ELSE referrer END) AS source,
    CASE WHEN utm_source IS NOT NULL AND utm_source <> '' THEN 'utm'
         WHEN referrer IS NULL OR referrer = '' THEN 'direct'
         ELSE 'referrer' END AS kind,
    COUNT(*)::BIGINT
  FROM public.crm_pageviews
  WHERE occurred_at >= _from AND occurred_at < _to
  GROUP BY 1, 2
  ORDER BY 3 DESC
  LIMIT _limit;
$$;

-- 6. RPC: funnel (visitors -> identified -> engaged)
CREATE OR REPLACE FUNCTION public.analytics_funnel(
  _from TIMESTAMPTZ,
  _to TIMESTAMPTZ,
  _workspace TEXT DEFAULT NULL
)
RETURNS TABLE (
  visitors BIGINT,
  identified BIGINT,
  contacts_created BIGINT,
  buyers BIGINT
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    (SELECT COUNT(DISTINCT anonymous_id) FROM crm_pageviews WHERE occurred_at >= _from AND occurred_at < _to)::BIGINT,
    (SELECT COUNT(DISTINCT contact_id) FROM crm_pageviews WHERE occurred_at >= _from AND occurred_at < _to AND contact_id IS NOT NULL)::BIGINT,
    (SELECT COUNT(*) FROM crm_contacts WHERE created_at >= _from AND created_at < _to
       AND (_workspace IS NULL OR _workspace = ANY(workspaces)))::BIGINT,
    (SELECT COUNT(*) FROM crm_contacts WHERE created_at >= _from AND created_at < _to
       AND (total_orders > 0 OR total_tickets > 0)
       AND (_workspace IS NULL OR _workspace = ANY(workspaces)))::BIGINT;
$$;

-- 7. RPC: revenue summary (from crm_contacts aggregates)
CREATE OR REPLACE FUNCTION public.analytics_revenue(
  _from TIMESTAMPTZ,
  _to TIMESTAMPTZ,
  _workspace TEXT DEFAULT NULL
)
RETURNS TABLE (
  total_revenue NUMERIC,
  total_orders BIGINT,
  total_tickets BIGINT,
  paying_customers BIGINT,
  avg_order_value NUMERIC
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    COALESCE(SUM(total_spent), 0)::NUMERIC,
    COALESCE(SUM(total_orders), 0)::BIGINT,
    COALESCE(SUM(total_tickets), 0)::BIGINT,
    COUNT(*) FILTER (WHERE total_orders > 0 OR total_tickets > 0)::BIGINT,
    CASE WHEN COALESCE(SUM(total_orders), 0) > 0
         THEN COALESCE(SUM(total_spent), 0) / SUM(total_orders)
         ELSE 0 END::NUMERIC
  FROM public.crm_contacts
  WHERE updated_at >= _from AND updated_at < _to
    AND (_workspace IS NULL OR _workspace = ANY(workspaces));
$$;

-- 8. RPC: CRM engagement summary
CREATE OR REPLACE FUNCTION public.analytics_engagement(
  _from TIMESTAMPTZ,
  _to TIMESTAMPTZ,
  _workspace TEXT DEFAULT NULL
)
RETURNS TABLE (
  new_contacts BIGINT,
  total_contacts BIGINT,
  messages_sent BIGINT,
  messages_opened BIGINT,
  messages_clicked BIGINT,
  open_rate NUMERIC,
  click_rate NUMERIC
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  WITH msg AS (
    SELECT
      COUNT(*) FILTER (WHERE sent_at IS NOT NULL) AS sent,
      COUNT(*) FILTER (WHERE opened_at IS NOT NULL) AS opened,
      COUNT(*) FILTER (WHERE clicked_at IS NOT NULL) AS clicked
    FROM crm_messages
    WHERE created_at >= _from AND created_at < _to
      AND (_workspace IS NULL OR workspace = _workspace)
  )
  SELECT
    (SELECT COUNT(*) FROM crm_contacts WHERE created_at >= _from AND created_at < _to
       AND (_workspace IS NULL OR _workspace = ANY(workspaces)))::BIGINT,
    (SELECT COUNT(*) FROM crm_contacts
       WHERE (_workspace IS NULL OR _workspace = ANY(workspaces)))::BIGINT,
    msg.sent::BIGINT,
    msg.opened::BIGINT,
    msg.clicked::BIGINT,
    CASE WHEN msg.sent > 0 THEN ROUND(msg.opened::NUMERIC / msg.sent * 100, 2) ELSE 0 END,
    CASE WHEN msg.sent > 0 THEN ROUND(msg.clicked::NUMERIC / msg.sent * 100, 2) ELSE 0 END
  FROM msg;
$$;