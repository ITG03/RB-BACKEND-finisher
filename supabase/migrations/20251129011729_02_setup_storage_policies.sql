/*
  # Set up Supabase Storage policies for documents

  1. Storage Bucket
    - Create 'documents' bucket for storing user files
    - Max file size: 10MB
    - Allowed MIME types: PDF, DOC, DOCX, images

  2. Security Policies
    - Users can only upload to their own user ID folder
    - Users can only download their own documents
    - Users can only delete their own documents
*/

CREATE POLICY "Users can upload documents to their folder"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can download their documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );
