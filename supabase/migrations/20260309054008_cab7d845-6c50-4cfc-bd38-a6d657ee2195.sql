
-- Create the style-images storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('style-images', 'style-images', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to style-images bucket
CREATE POLICY "Authenticated users can upload style images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'style-images');

-- Allow public read access
CREATE POLICY "Public can view style images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'style-images');

-- Allow authenticated users to update their uploads
CREATE POLICY "Authenticated users can update style images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'style-images');

-- Allow authenticated users to delete style images
CREATE POLICY "Authenticated users can delete style images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'style-images');
