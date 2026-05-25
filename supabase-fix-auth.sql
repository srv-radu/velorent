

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
