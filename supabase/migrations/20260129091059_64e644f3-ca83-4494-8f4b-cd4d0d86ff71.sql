-- Drop the unused food_records table
DROP TABLE IF EXISTS public.food_records;

-- Drop the unused storage bucket and its objects
DELETE FROM storage.objects WHERE bucket_id = 'food-images';
DELETE FROM storage.buckets WHERE id = 'food-images';