INSERT INTO public.cars (category, name, image_url, description, seats, transmission, motor_volume, bluetooth, ac, price, stock)
SELECT 'popular', 'VW Golf', 'https://images.unsplash.com/photo-1542362565-b07e5c7a41d4?w=600&q=80', 'Compactă, confortabilă, ideală pentru familie.', 5, 'automatic', '1.4L', true, true, 750, 3
WHERE NOT EXISTS (SELECT 1 FROM public.cars WHERE name ILIKE '%Golf%');

INSERT INTO public.cars (category, name, image_url, description, seats, transmission, motor_volume, bluetooth, ac, price, stock)
SELECT 'electric', 'Tesla Model 3', 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80', 'Zero emisii, autonomie mare.', 5, 'automatic', 'Electric', true, true, 900, 3
WHERE NOT EXISTS (SELECT 1 FROM public.cars WHERE name ILIKE '%Tesla%');
