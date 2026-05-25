-- Rulează în Supabase → SQL Editor dacă prețurile din DB sunt vechi
UPDATE public.cars SET price = 550 WHERE name ILIKE '%Dacia Logan%';
UPDATE public.cars SET price = 750 WHERE name ILIKE '%Golf%';
