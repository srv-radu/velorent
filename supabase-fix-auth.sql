-- ============================================================
-- Fix login admin pentru salvare mașini în DB
-- Rulează în Supabase → SQL Editor
-- ============================================================

-- 1) În Dashboard: Authentication → Providers → Email
--    DEZACTIVEAZĂ "Confirm email"

-- 2) Authentication → URL Configuration
--    Site URL: http://localhost:5500
--    Redirect URLs: http://localhost:5500/**

-- 3) Dacă admin1 există dar parola nu e velo123:
--    Authentication → Users → admin1@gmail.com → Reset password → velo123

-- 4) Confirmă email manual (dacă e nevoie):
-- UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = 'admin1@gmail.com';

-- 5) Profil admin (obligatoriu pentru insert mașini):
INSERT INTO public.profiles (id, name, surname, email, role)
SELECT id, 'Admin', '', email, 'admin'
FROM auth.users
WHERE email = 'admin1@gmail.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';

INSERT INTO public.profiles (id, name, surname, email, role)
SELECT id, 'Admin', '', email, 'admin'
FROM auth.users
WHERE email = 'admin2@gmail.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';
