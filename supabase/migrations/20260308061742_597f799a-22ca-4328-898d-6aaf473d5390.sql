
-- Trigger function to auto-increment generations_used when a new generation is inserted
CREATE OR REPLACE FUNCTION public.increment_generations_used()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.user_subscriptions
  SET generations_used = generations_used + 1,
      updated_at = now()
  WHERE user_id = NEW.user_id;
  RETURN NEW;
END;
$function$;

-- Create trigger on generations table
CREATE TRIGGER on_generation_inserted
  AFTER INSERT ON public.generations
  FOR EACH ROW
  EXECUTE FUNCTION public.increment_generations_used();

-- Enable realtime for user_subscriptions so dashboard can subscribe
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_subscriptions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.generations;
