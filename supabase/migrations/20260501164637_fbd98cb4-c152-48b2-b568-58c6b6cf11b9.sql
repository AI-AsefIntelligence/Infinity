
-- ============ cms_pages ============
CREATE TABLE public.cms_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  title text NOT NULL,
  workspace text NOT NULL CHECK (workspace IN ('brands','encounter','editions')),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read cms pages"
  ON public.cms_pages FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Workspace admins can insert cms pages"
  ON public.cms_pages FOR INSERT
  TO authenticated
  WITH CHECK (public.can_write_workspace(auth.uid(), workspace));

CREATE POLICY "Workspace admins can update cms pages"
  ON public.cms_pages FOR UPDATE
  TO authenticated
  USING (public.can_write_workspace(auth.uid(), workspace));

CREATE POLICY "Workspace admins can delete cms pages"
  ON public.cms_pages FOR DELETE
  TO authenticated
  USING (public.can_write_workspace(auth.uid(), workspace));

CREATE TRIGGER update_cms_pages_updated_at
  BEFORE UPDATE ON public.cms_pages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ cms_sections ============
CREATE TABLE public.cms_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL REFERENCES public.cms_pages(id) ON DELETE CASCADE,
  block_type text NOT NULL,
  props jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_live boolean NOT NULL DEFAULT true,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_cms_sections_page ON public.cms_sections(page_id, sort_order);

ALTER TABLE public.cms_sections ENABLE ROW LEVEL SECURITY;

-- Public can only read live sections (drafts hidden from frontend)
CREATE POLICY "Anyone can read live sections"
  ON public.cms_sections FOR SELECT
  TO anon, authenticated
  USING (
    is_live = true
    OR EXISTS (
      SELECT 1 FROM public.cms_pages p
      WHERE p.id = cms_sections.page_id
        AND public.can_write_workspace(auth.uid(), p.workspace)
    )
  );

CREATE POLICY "Workspace admins can insert sections"
  ON public.cms_sections FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.cms_pages p
      WHERE p.id = page_id
        AND public.can_write_workspace(auth.uid(), p.workspace)
    )
  );

CREATE POLICY "Workspace admins can update sections"
  ON public.cms_sections FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.cms_pages p
      WHERE p.id = page_id
        AND public.can_write_workspace(auth.uid(), p.workspace)
    )
  );

CREATE POLICY "Workspace admins can delete sections"
  ON public.cms_sections FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.cms_pages p
      WHERE p.id = page_id
        AND public.can_write_workspace(auth.uid(), p.workspace)
    )
  );

CREATE TRIGGER update_cms_sections_updated_at
  BEFORE UPDATE ON public.cms_sections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ Seed pages ============
INSERT INTO public.cms_pages (key, title, workspace) VALUES
  ('homepage',     'Homepage',          'brands'),
  ('brand-nova',   'Nova Brand Page',   'brands'),
  ('brand-ltm',    'Live The Moment Brand Page', 'brands'),
  ('brand-x-force','X-Force Brand Page','brands'),
  ('encounter',    'Encounter Landing', 'encounter'),
  ('editions',     'Editions Landing',  'editions')
ON CONFLICT (key) DO NOTHING;
