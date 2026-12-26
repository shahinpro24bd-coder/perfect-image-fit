-- DUS website schema: tables, RLS policies, admin role, media bucket.
-- Apply once on the new Supabase project (SQL editor or supabase db push).

INSERT INTO storage.buckets (id, name, public)
VALUES ('site-media', 'site-media', false)
ON CONFLICT (id) DO NOTHING;

CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE POLICY "Users see own roles" ON public.user_roles FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.site_content (
  key text PRIMARY KEY,
  value_en text NOT NULL,
  value_bn text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'text',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid,
  CONSTRAINT site_content_kind_valid CHECK (kind IN ('text', 'image', 'link', 'json'))
);
GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_content TO authenticated;
GRANT ALL ON public.site_content TO service_role;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads site content" ON public.site_content FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins add site content" ON public.site_content FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins change site content" ON public.site_content FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins remove site content" ON public.site_content FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, company text, phone text NOT NULL, email text,
  location text NOT NULL, service text NOT NULL, property_type text,
  details text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  notes text,
  follow_up_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.quote_requests TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quote_requests TO authenticated;
GRANT ALL ON public.quote_requests TO service_role;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can submit" ON public.quote_requests FOR INSERT TO anon
  WITH CHECK (status = 'new' AND notes IS NULL AND follow_up_date IS NULL AND length(name) BETWEEN 1 AND 120 AND length(phone) BETWEEN 1 AND 40 AND length(details) BETWEEN 1 AND 3000 AND length(location) <= 300 AND length(service) <= 200);
CREATE POLICY "Signed-in can submit, admins add" ON public.quote_requests FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) OR (status = 'new' AND notes IS NULL AND follow_up_date IS NULL AND length(name) BETWEEN 1 AND 120 AND length(phone) BETWEEN 1 AND 40 AND length(details) BETWEEN 1 AND 3000 AND length(location) <= 300 AND length(service) <= 200));
CREATE POLICY "Admins read requests" ON public.quote_requests FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins change requests" ON public.quote_requests FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins remove requests" ON public.quote_requests FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, company text, phone text, email text, address text, notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.amc_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL, property text, plan text,
  status text NOT NULL DEFAULT 'active',
  start_date date, end_date date, visits_per_year integer, next_visit date, amount numeric, notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL, customer_name text, location text, service text, technician text,
  status text NOT NULL DEFAULT 'scheduled', priority text NOT NULL DEFAULT 'normal',
  scheduled_date date, scheduled_time text, notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_no text NOT NULL, customer_name text NOT NULL,
  amount numeric NOT NULL DEFAULT 0, vat_percent numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'unpaid',
  issue_date date NOT NULL DEFAULT current_date, due_date date, paid_date date,
  description text, notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customers, public.amc_contracts, public.jobs, public.invoices TO authenticated;
GRANT ALL ON public.customers, public.amc_contracts, public.jobs, public.invoices TO service_role;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.amc_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage customers" ON public.customers FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins manage amc_contracts" ON public.amc_contracts FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins manage jobs" ON public.jobs FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins manage invoices" ON public.invoices FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.admin_account (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  username text NOT NULL DEFAULT 'admin' CHECK (username ~ '^[A-Za-z0-9._-]{3,100}$'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.admin_account TO authenticated;
GRANT ALL ON public.admin_account TO service_role;
ALTER TABLE public.admin_account ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin reads account" ON public.admin_account FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin updates account" ON public.admin_account FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
INSERT INTO public.admin_account (id, username) VALUES (true, 'admin');

CREATE POLICY "Anyone views uploaded site images" ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'site-media' AND name ~ '^uploads/[A-Za-z0-9][A-Za-z0-9._-]{0,180}$');
CREATE POLICY "Signed-in view uploads, admins list site media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'site-media' AND (name ~ '^uploads/[A-Za-z0-9][A-Za-z0-9._-]{0,180}$' OR (select public.has_role((select auth.uid()), 'admin'))));
CREATE POLICY "Admins upload site media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-media' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update site media" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'site-media' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete site media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-media' AND (select public.has_role((select auth.uid()), 'admin')));
