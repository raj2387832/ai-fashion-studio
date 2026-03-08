
CREATE TABLE public.clothing_styles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Casual',
  image_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.clothing_styles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage styles" ON public.clothing_styles
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view active styles" ON public.clothing_styles
  FOR SELECT TO authenticated
  USING (is_active = true);

INSERT INTO public.clothing_styles (name, category, is_active) VALUES
  ('T-Shirt', 'Casual', true),
  ('Hoodie', 'Casual', true),
  ('Suit', 'Formal', true),
  ('Dress', 'Formal', true),
  ('Saree', 'Ethnic', true),
  ('Sportswear', 'Athletic', true),
  ('Jacket', 'Outerwear', true),
  ('Formal Shirt', 'Formal', false);
