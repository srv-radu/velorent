CREATE OR REPLACE FUNCTION public.is_velorent_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RETURN true;
  END IF;
  IF EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid()
    AND lower(email) IN ('admin1@gmail.com', 'admin2@gmail.com')
  ) THEN
    RETURN true;
  END IF;
  RETURN false;
END;
$$;

DROP POLICY IF EXISTS "cars_admin_insert" ON public.cars;
DROP POLICY IF EXISTS "cars_admin_update" ON public.cars;
DROP POLICY IF EXISTS "cars_admin_delete" ON public.cars;

CREATE POLICY "cars_admin_insert" ON public.cars
  FOR INSERT WITH CHECK (public.is_velorent_admin());

CREATE POLICY "cars_admin_update" ON public.cars
  FOR UPDATE USING (public.is_velorent_admin());

CREATE POLICY "cars_admin_delete" ON public.cars
  FOR DELETE USING (public.is_velorent_admin());

GRANT EXECUTE ON FUNCTION public.is_velorent_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_velorent_admin() TO anon;
