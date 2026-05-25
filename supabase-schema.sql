-- ============================================================
-- VeloRent — Supabase database schema
-- Run this in: Supabase Dashboard → SQL Editor → New query
-- ============================================================

-- 1) Profiles (extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  surname TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2) Cars
CREATE TABLE IF NOT EXISTS public.cars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('economy', 'popular', 'electric', 'premium')),
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  seats INT NOT NULL DEFAULT 5,
  transmission TEXT NOT NULL CHECK (transmission IN ('manual', 'automatic')),
  motor_volume TEXT NOT NULL DEFAULT '',
  bluetooth BOOLEAN NOT NULL DEFAULT TRUE,
  ac BOOLEAN NOT NULL DEFAULT TRUE,
  price INT NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3) Contact messages
CREATE TABLE IF NOT EXISTS public.contact (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_role TEXT := 'user';
BEGIN
  IF NEW.email IN ('admin1@gmail.com', 'admin2@gmail.com') THEN
    user_role := 'admin';
  END IF;

  INSERT INTO public.profiles (id, name, surname, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'surname', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', user_role)
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    surname = EXCLUDED.surname,
    email = EXCLUDED.email,
    role = EXCLUDED.role;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update own row
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Cars: everyone can read
CREATE POLICY "cars_select_all" ON public.cars
  FOR SELECT USING (true);

-- Cars: only admins insert/update/delete
CREATE POLICY "cars_admin_insert" ON public.cars
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "cars_admin_update" ON public.cars
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "cars_admin_delete" ON public.cars
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Contact: anyone can submit (anon + authenticated)
CREATE POLICY "contact_insert_all" ON public.contact
  FOR INSERT WITH CHECK (true);

-- Seed initial cars
INSERT INTO public.cars (category, name, image_url, description, seats, transmission, motor_volume, bluetooth, ac, price, stock)
VALUES
  ('economy', 'Dacia Logan', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&q=80', 'Fiabilă și economică pentru oraș.', 5, 'manual', '1.0L', true, true, 550, 5),
  ('popular', 'VW Golf', 'https://images.unsplash.com/photo-1542362565-b07e5c7a41d4?w=600&q=80', 'Compactă, confortabilă, ideală pentru familie.', 5, 'automatic', '1.4L', true, true, 750, 3),
  ('electric', 'Tesla Model 3', 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80', 'Zero emisii, autonomie mare.', 5, 'automatic', 'Electric', true, true, 900, 3),
  ('premium', 'BMW Seria 5', 'https://images.unsplash.com/photo-1555215695-3004980adade?w=600&q=80', 'Lux și performanță premium.', 5, 'automatic', '2.0L', true, true, 1200, 2)
;
