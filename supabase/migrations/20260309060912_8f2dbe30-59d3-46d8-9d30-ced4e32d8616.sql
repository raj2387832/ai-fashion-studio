
-- Drop existing admin-only policy and recreate to include owner
DROP POLICY IF EXISTS "Admins can manage styles" ON public.clothing_styles;
CREATE POLICY "Admins and owners can manage styles"
  ON public.clothing_styles
  FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'owner'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'owner'::app_role));
