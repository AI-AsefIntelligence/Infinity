
-- ============ PHASE 3: CRM CORE ============

-- 1) crm_contacts: shared customer profile across workspaces
CREATE TABLE public.crm_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  email text NOT NULL,
  phone text,
  first_name text,
  last_name text,
  -- workspace affinity: which workspaces this contact has interacted with
  workspaces text[] NOT NULL DEFAULT ARRAY[]::text[],
  brand_affinity text[] NOT NULL DEFAULT ARRAY[]::text[], -- e.g. ['nova','ltm','xforce']
  source text, -- newsletter | contact_form | order | ticket | manual
  is_subscribed boolean NOT NULL DEFAULT true,
  total_orders integer NOT NULL DEFAULT 0,
  total_spent numeric NOT NULL DEFAULT 0,
  total_tickets integer NOT NULL DEFAULT 0,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email)
);
CREATE INDEX idx_crm_contacts_email ON public.crm_contacts (email);
CREATE INDEX idx_crm_contacts_workspaces ON public.crm_contacts USING GIN (workspaces);
CREATE INDEX idx_crm_contacts_user_id ON public.crm_contacts (user_id);

ALTER TABLE public.crm_contacts ENABLE ROW LEVEL SECURITY;

-- Public can self-insert (newsletter/contact form), can update own row if logged in
CREATE POLICY "Anyone can insert contact"
  ON public.crm_contacts FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Workspace admins can read contacts"
  ON public.crm_contacts FOR SELECT TO authenticated
  USING (
    is_master_admin(auth.uid())
    OR has_workspace_access(auth.uid(), 'brands')
    OR has_workspace_access(auth.uid(), 'encounter')
    OR has_workspace_access(auth.uid(), 'editions')
    OR auth.uid() = user_id
  );

CREATE POLICY "Workspace admins can update contacts"
  ON public.crm_contacts FOR UPDATE TO authenticated
  USING (
    is_master_admin(auth.uid())
    OR can_write_workspace(auth.uid(), 'brands')
    OR can_write_workspace(auth.uid(), 'encounter')
    OR can_write_workspace(auth.uid(), 'editions')
    OR auth.uid() = user_id
  );

CREATE POLICY "Master admins can delete contacts"
  ON public.crm_contacts FOR DELETE TO authenticated
  USING (is_master_admin(auth.uid()));

CREATE TRIGGER crm_contacts_updated_at
  BEFORE UPDATE ON public.crm_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2) crm_tags: workspace-scoped tags
CREATE TABLE public.crm_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace text NOT NULL,
  name text NOT NULL,
  color text NOT NULL DEFAULT '#6366f1',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace, name)
);
ALTER TABLE public.crm_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read tags"
  ON public.crm_tags FOR SELECT TO authenticated
  USING (has_workspace_access(auth.uid(), workspace));
CREATE POLICY "Admins write tags"
  ON public.crm_tags FOR INSERT TO authenticated
  WITH CHECK (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins update tags"
  ON public.crm_tags FOR UPDATE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins delete tags"
  ON public.crm_tags FOR DELETE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));

-- 3) crm_contact_tags
CREATE TABLE public.crm_contact_tags (
  contact_id uuid NOT NULL REFERENCES public.crm_contacts(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.crm_tags(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (contact_id, tag_id)
);
ALTER TABLE public.crm_contact_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read contact tags"
  ON public.crm_contact_tags FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.crm_tags t WHERE t.id = tag_id AND has_workspace_access(auth.uid(), t.workspace))
  );
CREATE POLICY "Admins write contact tags"
  ON public.crm_contact_tags FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.crm_tags t WHERE t.id = tag_id AND can_write_workspace(auth.uid(), t.workspace))
  );
CREATE POLICY "Admins delete contact tags"
  ON public.crm_contact_tags FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.crm_tags t WHERE t.id = tag_id AND can_write_workspace(auth.uid(), t.workspace))
  );

-- 4) crm_notes
CREATE TABLE public.crm_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.crm_contacts(id) ON DELETE CASCADE,
  workspace text NOT NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.crm_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read notes"
  ON public.crm_notes FOR SELECT TO authenticated
  USING (has_workspace_access(auth.uid(), workspace));
CREATE POLICY "Admins write notes"
  ON public.crm_notes FOR INSERT TO authenticated
  WITH CHECK (can_write_workspace(auth.uid(), workspace) AND author_id = auth.uid());
CREATE POLICY "Authors delete own notes"
  ON public.crm_notes FOR DELETE TO authenticated
  USING (author_id = auth.uid() OR is_master_admin(auth.uid()));

-- 5) crm_activity: timeline (page views, orders, messages, signup, manual)
CREATE TABLE public.crm_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES public.crm_contacts(id) ON DELETE CASCADE,
  anonymous_id text, -- for events before identification
  workspace text,
  activity_type text NOT NULL, -- pageview | session | order | ticket | message_sent | message_opened | message_clicked | signup | note | tag_added
  title text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_crm_activity_contact ON public.crm_activity (contact_id, occurred_at DESC);
CREATE INDEX idx_crm_activity_anon ON public.crm_activity (anonymous_id, occurred_at DESC);
CREATE INDEX idx_crm_activity_type ON public.crm_activity (activity_type, occurred_at DESC);

ALTER TABLE public.crm_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert activity"
  ON public.crm_activity FOR INSERT TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Admins read activity"
  ON public.crm_activity FOR SELECT TO authenticated
  USING (
    is_master_admin(auth.uid())
    OR (workspace IS NOT NULL AND has_workspace_access(auth.uid(), workspace))
    OR has_workspace_access(auth.uid(), 'brands')
    OR has_workspace_access(auth.uid(), 'encounter')
    OR has_workspace_access(auth.uid(), 'editions')
  );

-- 6) crm_pageviews: lightweight PV/UV aggregation source
CREATE TABLE public.crm_pageviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anonymous_id text NOT NULL,
  contact_id uuid REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  path text NOT NULL,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  user_agent text,
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_pageviews_session ON public.crm_pageviews (session_id, occurred_at);
CREATE INDEX idx_pageviews_anon ON public.crm_pageviews (anonymous_id, occurred_at DESC);
CREATE INDEX idx_pageviews_path ON public.crm_pageviews (path, occurred_at DESC);

ALTER TABLE public.crm_pageviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert pageviews"
  ON public.crm_pageviews FOR INSERT TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Admins read pageviews"
  ON public.crm_pageviews FOR SELECT TO authenticated
  USING (
    is_master_admin(auth.uid())
    OR has_workspace_access(auth.uid(), 'brands')
    OR has_workspace_access(auth.uid(), 'encounter')
    OR has_workspace_access(auth.uid(), 'editions')
  );

-- 7) crm_segments (rule-based) and crm_lists (static)
CREATE TABLE public.crm_segments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace text NOT NULL,
  name text NOT NULL,
  description text,
  rules jsonb NOT NULL DEFAULT '{"all":[]}'::jsonb, -- { all: [{field, op, value}, ...] } / { any: [...] }
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.crm_segments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read segments"
  ON public.crm_segments FOR SELECT TO authenticated
  USING (has_workspace_access(auth.uid(), workspace));
CREATE POLICY "Admins write segments"
  ON public.crm_segments FOR INSERT TO authenticated
  WITH CHECK (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins update segments"
  ON public.crm_segments FOR UPDATE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins delete segments"
  ON public.crm_segments FOR DELETE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));

CREATE TRIGGER crm_segments_updated_at
  BEFORE UPDATE ON public.crm_segments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.crm_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace text NOT NULL,
  name text NOT NULL,
  description text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.crm_lists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read lists"
  ON public.crm_lists FOR SELECT TO authenticated
  USING (has_workspace_access(auth.uid(), workspace));
CREATE POLICY "Admins write lists"
  ON public.crm_lists FOR INSERT TO authenticated
  WITH CHECK (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins update lists"
  ON public.crm_lists FOR UPDATE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins delete lists"
  ON public.crm_lists FOR DELETE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));

CREATE TRIGGER crm_lists_updated_at
  BEFORE UPDATE ON public.crm_lists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.crm_list_members (
  list_id uuid NOT NULL REFERENCES public.crm_lists(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES public.crm_contacts(id) ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (list_id, contact_id)
);
ALTER TABLE public.crm_list_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read list members"
  ON public.crm_list_members FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.crm_lists l WHERE l.id = list_id AND has_workspace_access(auth.uid(), l.workspace)));
CREATE POLICY "Admins write list members"
  ON public.crm_list_members FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.crm_lists l WHERE l.id = list_id AND can_write_workspace(auth.uid(), l.workspace)));
CREATE POLICY "Admins delete list members"
  ON public.crm_list_members FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.crm_lists l WHERE l.id = list_id AND can_write_workspace(auth.uid(), l.workspace)));

-- 8) crm_campaigns: messaging composer (email-only for now, channel field for future)
CREATE TABLE public.crm_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace text NOT NULL,
  name text NOT NULL,
  channel text NOT NULL DEFAULT 'email', -- email | sms | whatsapp | push
  subject text,
  body_html text,
  body_text text,
  audience_kind text NOT NULL DEFAULT 'list', -- list | segment
  audience_id uuid, -- list_id or segment_id
  status text NOT NULL DEFAULT 'draft', -- draft | scheduled | sending | sent | failed
  scheduled_at timestamptz,
  sent_at timestamptz,
  recipients_count integer NOT NULL DEFAULT 0,
  sent_count integer NOT NULL DEFAULT 0,
  opened_count integer NOT NULL DEFAULT 0,
  clicked_count integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.crm_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read campaigns"
  ON public.crm_campaigns FOR SELECT TO authenticated
  USING (has_workspace_access(auth.uid(), workspace));
CREATE POLICY "Admins write campaigns"
  ON public.crm_campaigns FOR INSERT TO authenticated
  WITH CHECK (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins update campaigns"
  ON public.crm_campaigns FOR UPDATE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins delete campaigns"
  ON public.crm_campaigns FOR DELETE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));

CREATE TRIGGER crm_campaigns_updated_at
  BEFORE UPDATE ON public.crm_campaigns
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 9) crm_messages: per-recipient send log
CREATE TABLE public.crm_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES public.crm_campaigns(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  workspace text NOT NULL,
  channel text NOT NULL DEFAULT 'email',
  recipient text NOT NULL,
  subject text,
  status text NOT NULL DEFAULT 'queued', -- queued | sent | delivered | opened | clicked | bounced | failed
  error text,
  sent_at timestamptz,
  opened_at timestamptz,
  clicked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_crm_messages_campaign ON public.crm_messages (campaign_id);
CREATE INDEX idx_crm_messages_contact ON public.crm_messages (contact_id, created_at DESC);

ALTER TABLE public.crm_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read messages"
  ON public.crm_messages FOR SELECT TO authenticated
  USING (has_workspace_access(auth.uid(), workspace));
CREATE POLICY "Admins write messages"
  ON public.crm_messages FOR INSERT TO authenticated
  WITH CHECK (can_write_workspace(auth.uid(), workspace));
CREATE POLICY "Admins update messages"
  ON public.crm_messages FOR UPDATE TO authenticated
  USING (can_write_workspace(auth.uid(), workspace));
