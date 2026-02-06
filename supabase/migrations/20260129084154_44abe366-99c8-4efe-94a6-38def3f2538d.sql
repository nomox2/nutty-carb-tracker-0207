-- Secure food_records access (owner-only)
ALTER TABLE public.food_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_records FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view all food records" ON public.food_records;
DROP POLICY IF EXISTS "Anyone can insert food records" ON public.food_records;
DROP POLICY IF EXISTS "Anyone can delete food records" ON public.food_records;

CREATE POLICY "Users can view their own food records"
ON public.food_records
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own food records"
ON public.food_records
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own food records"
ON public.food_records
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own food records"
ON public.food_records
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Secure file storage bucket + policies
UPDATE storage.buckets
SET public = false
WHERE id = 'food-images';

DROP POLICY IF EXISTS "Anyone can view food images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload food images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete food images" ON storage.objects;

CREATE POLICY "Users can view their own food images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'food-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can upload their own food images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'food-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own food images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'food-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'food-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own food images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'food-images'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
