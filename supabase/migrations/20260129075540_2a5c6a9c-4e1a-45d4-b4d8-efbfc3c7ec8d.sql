-- Create food_records table to store analyzed food data
CREATE TABLE public.food_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  food_name TEXT NOT NULL,
  description TEXT,
  carbohydrate_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  sugar_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  carb_level TEXT NOT NULL DEFAULT 'medium' CHECK (carb_level IN ('low', 'medium', 'high')),
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.food_records ENABLE ROW LEVEL SECURITY;

-- Create policy for public access (no auth required for this app)
CREATE POLICY "Anyone can view all food records" 
ON public.food_records 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can insert food records" 
ON public.food_records 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can delete food records" 
ON public.food_records 
FOR DELETE 
USING (true);

-- Create storage bucket for food images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('food-images', 'food-images', true);

-- Storage policies for food images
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