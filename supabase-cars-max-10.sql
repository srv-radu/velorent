CREATE OR REPLACE FUNCTION public.check_cars_max_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  car_count INT;
BEGIN
  SELECT COUNT(*)::INT INTO car_count FROM public.cars;
  IF car_count >= 10 THEN
    RAISE EXCEPTION 'Maximum 10 cars allowed in VeloRent fleet';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS cars_max_limit_insert ON public.cars;
CREATE TRIGGER cars_max_limit_insert
  BEFORE INSERT ON public.cars
  FOR EACH ROW
  EXECUTE FUNCTION public.check_cars_max_limit();

INSERT INTO public.cars (category, name, image_url, description, seats, transmission, motor_volume, bluetooth, ac, price, stock)
SELECT 'popular', 'VW Golf', 'https://images.unsplash.com/photo-1542362565-b07e5c7a41d4?w=600&q=80', 'Compactă, confortabilă, ideală pentru familie.', 5, 'automatic', '1.4L', true, true, 750, 3
WHERE NOT EXISTS (SELECT 1 FROM public.cars WHERE name ILIKE '%Golf%');
