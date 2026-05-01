
-- ============================================
-- PROFILES
-- ============================================
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles viewable by authenticated users"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- ROLES
-- ============================================
CREATE TYPE public.app_role AS ENUM (
  'master_admin',
  'brands_admin',
  'brands_editor',
  'encounter_admin',
  'encounter_editor',
  'editions_admin',
  'editions_editor'
);

CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  granted_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer functions to avoid RLS recursion
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION public.is_master_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'master_admin'
  );
$$;

-- workspace = 'brands' | 'encounter' | 'editions'
CREATE OR REPLACE FUNCTION public.has_workspace_access(_user_id UUID, _workspace TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        role = 'master_admin'
        OR role::text LIKE (_workspace || '_%')
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.can_write_workspace(_user_id UUID, _workspace TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        role = 'master_admin'
        OR role::text = (_workspace || '_admin')
        OR role::text = (_workspace || '_editor')
      )
  );
$$;

-- user_roles policies
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Master admins can view all roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.is_master_admin(auth.uid()));

CREATE POLICY "Master admins can insert roles"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_master_admin(auth.uid()));

CREATE POLICY "Master admins can delete roles"
  ON public.user_roles FOR DELETE
  TO authenticated
  USING (public.is_master_admin(auth.uid()));

-- ============================================
-- TIGHTEN EXISTING TABLE POLICIES
-- ============================================
-- products → editions workspace
DROP POLICY IF EXISTS "Anyone can insert products" ON public.products;
DROP POLICY IF EXISTS "Anyone can update products" ON public.products;
DROP POLICY IF EXISTS "Anyone can delete products" ON public.products;

CREATE POLICY "Editions admins can insert products"
  ON public.products FOR INSERT TO authenticated
  WITH CHECK (public.can_write_workspace(auth.uid(), 'editions'));
CREATE POLICY "Editions admins can update products"
  ON public.products FOR UPDATE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'editions'));
CREATE POLICY "Editions admins can delete products"
  ON public.products FOR DELETE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'editions'));

-- categories → editions workspace
DROP POLICY IF EXISTS "Anyone can insert categories" ON public.categories;
DROP POLICY IF EXISTS "Anyone can update categories" ON public.categories;
DROP POLICY IF EXISTS "Anyone can delete categories" ON public.categories;

CREATE POLICY "Editions admins can insert categories"
  ON public.categories FOR INSERT TO authenticated
  WITH CHECK (public.can_write_workspace(auth.uid(), 'editions'));
CREATE POLICY "Editions admins can update categories"
  ON public.categories FOR UPDATE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'editions'));
CREATE POLICY "Editions admins can delete categories"
  ON public.categories FOR DELETE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'editions'));

-- events → encounter workspace
DROP POLICY IF EXISTS "Anyone can insert events" ON public.events;
DROP POLICY IF EXISTS "Anyone can update events" ON public.events;
DROP POLICY IF EXISTS "Anyone can delete events" ON public.events;

CREATE POLICY "Encounter admins can insert events"
  ON public.events FOR INSERT TO authenticated
  WITH CHECK (public.can_write_workspace(auth.uid(), 'encounter'));
CREATE POLICY "Encounter admins can update events"
  ON public.events FOR UPDATE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'encounter'));
CREATE POLICY "Encounter admins can delete events"
  ON public.events FOR DELETE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'encounter'));

-- homepage_banners → brands workspace
DROP POLICY IF EXISTS "Anyone can insert banners" ON public.homepage_banners;
DROP POLICY IF EXISTS "Anyone can update banners" ON public.homepage_banners;
DROP POLICY IF EXISTS "Anyone can delete banners" ON public.homepage_banners;

CREATE POLICY "Brands admins can insert banners"
  ON public.homepage_banners FOR INSERT TO authenticated
  WITH CHECK (public.can_write_workspace(auth.uid(), 'brands'));
CREATE POLICY "Brands admins can update banners"
  ON public.homepage_banners FOR UPDATE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'brands'));
CREATE POLICY "Brands admins can delete banners"
  ON public.homepage_banners FOR DELETE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'brands'));

-- site_content → brands workspace (shared content)
DROP POLICY IF EXISTS "Anyone can insert site content" ON public.site_content;
DROP POLICY IF EXISTS "Anyone can update site content" ON public.site_content;
DROP POLICY IF EXISTS "Anyone can delete site content" ON public.site_content;

CREATE POLICY "Brands admins can insert site content"
  ON public.site_content FOR INSERT TO authenticated
  WITH CHECK (public.can_write_workspace(auth.uid(), 'brands'));
CREATE POLICY "Brands admins can update site content"
  ON public.site_content FOR UPDATE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'brands'));
CREATE POLICY "Brands admins can delete site content"
  ON public.site_content FOR DELETE TO authenticated
  USING (public.can_write_workspace(auth.uid(), 'brands'));

-- navigation_items → master admin only
DROP POLICY IF EXISTS "Anyone can insert navigation" ON public.navigation_items;
DROP POLICY IF EXISTS "Anyone can update navigation" ON public.navigation_items;
DROP POLICY IF EXISTS "Anyone can delete navigation" ON public.navigation_items;

CREATE POLICY "Master admins can insert navigation"
  ON public.navigation_items FOR INSERT TO authenticated
  WITH CHECK (public.is_master_admin(auth.uid()));
CREATE POLICY "Master admins can update navigation"
  ON public.navigation_items FOR UPDATE TO authenticated
  USING (public.is_master_admin(auth.uid()));
CREATE POLICY "Master admins can delete navigation"
  ON public.navigation_items FOR DELETE TO authenticated
  USING (public.is_master_admin(auth.uid()));
