CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.portfolio_admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_audit (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (char_length(action) BETWEEN 1 AND 120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.portfolio_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_portfolio_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(auth.jwt() ->> 'aal', '') = 'aal2'
    AND EXISTS (
      SELECT 1
      FROM public.portfolio_admins
      WHERE user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_portfolio_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_portfolio_admin() TO authenticated;

DROP POLICY IF EXISTS "Public reads portfolio content" ON public.portfolio_content;
DROP POLICY IF EXISTS "Admin reads own membership" ON public.portfolio_admins;
DROP POLICY IF EXISTS "Admins read audit log" ON public.admin_audit;

CREATE POLICY "Public reads portfolio content"
  ON public.portfolio_content FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admin reads own membership"
  ON public.portfolio_admins FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins read audit log"
  ON public.admin_audit FOR SELECT
  TO authenticated
  USING (public.is_portfolio_admin());

REVOKE INSERT, UPDATE, DELETE ON public.portfolio_content FROM anon, authenticated;
REVOKE ALL ON public.portfolio_admins, public.admin_audit FROM anon, authenticated;
GRANT SELECT ON public.portfolio_content TO anon, authenticated;
GRANT SELECT ON public.portfolio_admins, public.admin_audit TO authenticated;

CREATE OR REPLACE FUNCTION public.save_portfolio_content(payload JSONB)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_portfolio_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;

  IF payload IS NULL OR jsonb_typeof(payload) <> 'object' THEN
    RAISE EXCEPTION 'Content must be a JSON object' USING ERRCODE = '22023';
  END IF;

  IF octet_length(payload::TEXT) > 250000 THEN
    RAISE EXCEPTION 'Content exceeds the 250 KB limit' USING ERRCODE = '22001';
  END IF;

  INSERT INTO public.portfolio_content (id, content, updated_at)
  VALUES ('main', payload, NOW())
  ON CONFLICT (id) DO UPDATE
  SET content = EXCLUDED.content,
      updated_at = NOW();

  INSERT INTO public.admin_audit (user_id, action)
  VALUES (auth.uid(), 'save_portfolio_content');

  RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.save_portfolio_content(JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_portfolio_content(JSONB) TO authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-assets',
  'portfolio-assets',
  TRUE,
  8388608,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public reads portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Admins upload portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Admins update portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Admins delete portfolio assets" ON storage.objects;

CREATE POLICY "Public reads portfolio assets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-assets');

CREATE POLICY "Admins upload portfolio assets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_portfolio_admin());

CREATE POLICY "Admins update portfolio assets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-assets' AND public.is_portfolio_admin())
  WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_portfolio_admin());

CREATE POLICY "Admins delete portfolio assets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-assets' AND public.is_portfolio_admin());

NOTIFY pgrst, 'reload schema';
