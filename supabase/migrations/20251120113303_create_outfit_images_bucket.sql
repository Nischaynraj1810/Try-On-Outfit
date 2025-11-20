-- Create the 'outfit_images' storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('outfit_images', 'outfit_images', true);

-- Enable RLS on the 'outfit_images' bucket
-- Policy for authenticated users to upload images
CREATE POLICY "Allow authenticated uploads" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'outfit_images' AND auth.uid() = (STORAGE.FILENAME (name))::uuid);

-- Policy for anyone to read images (public access for display)
CREATE POLICY "Allow public read access" ON storage.objects FOR SELECT TO public USING (bucket_id = 'outfit_images');

-- Policy for authenticated users to delete their own images
CREATE POLICY "Allow authenticated deletes" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'outfit_images' AND auth.uid() = (STORAGE.FILENAME (name))::uuid);
