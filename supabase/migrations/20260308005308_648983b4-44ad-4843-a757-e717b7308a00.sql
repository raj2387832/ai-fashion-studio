
DROP POLICY "Anyone can view active styles" ON public.clothing_styles;

CREATE POLICY "Anyone can view active styles" ON public.clothing_styles
  FOR SELECT TO authenticated
  USING (is_active = true);

DROP POLICY "Admins can manage styles" ON public.clothing_styles;

CREATE POLICY "Admins can manage styles" ON public.clothing_styles
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
