
DROP POLICY "Anyone can send messages" ON public.messages;
CREATE POLICY "Anyone can send messages" ON public.messages
  FOR INSERT WITH CHECK (
    length(name) > 0 AND length(name) <= 100
    AND length(email) > 0 AND length(email) <= 255
    AND length(message) > 0 AND length(message) <= 1000
  );
