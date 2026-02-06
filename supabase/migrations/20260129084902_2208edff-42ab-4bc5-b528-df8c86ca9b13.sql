-- Revert to public access policies for food_records
DROP POLICY IF EXISTS "Users can view their own food records" ON public.food_records;
DROP POLICY IF EXISTS "Users can insert their own food records" ON public.food_records;
DROP POLICY IF EXISTS "Users can update their own food records" ON public.food_records;
DROP POLICY IF EXISTS "Users can delete their own food records" ON public.food_records;

CREATE POLICY "Anyone can view all food records"
ON public.food_records
FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert food records"
ON public.food_records
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update food records"
ON public.food_records
FOR UPDATE
USING (true)
WITH CHECK (true);

CREATE POLICY "Anyone can delete food records"
ON public.food_records
FOR DELETE
USING (true);

-- Revert storage bucket to public
UPDATE storage.buckets SET public = true WHERE id = 'food-images';

-- Revert storage policies
DROP POLICY IF EXISTS "Users can view their own food images" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own food images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own food images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own food images" ON storage.objects;

CREATE POLICY "Anyone can view food images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'food-images');

CREATE POLICY "Anyone can upload food images"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'food-images');

CREATE POLICY "Anyone can delete food images"
ON storage.objects
FOR DELETE
USING (bucket_id = 'food-images');