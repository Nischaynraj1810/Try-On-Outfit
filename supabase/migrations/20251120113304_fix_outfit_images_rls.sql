-- Fix RLS policies for 'outfit_images' bucket

-- Drop existing policies
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated deletes" ON storage.objects;

-- New policy for authenticated users to upload images
-- Checks if the object name starts with the user's UUID, effectively allowing uploads into their own folder.
CREATE POLICY "Allow authenticated uploads" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'outfit_images' AND starts_with(name, auth.uid()::text || '/'));

-- New policy for anyone to read images (public access for display)
CREATE POLICY "Allow public read access" ON storage.objects FOR SELECT TO public USING (bucket_id = 'outfit_images');

-- New policy for authenticated users to delete their own images
-- Checks if the object name starts with the user's UUID for deletion.
CREATE POLICY "Allow authenticated deletes" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'outfit_images' AND starts_with(name, auth.uid()::text || '/'));
