CREATE TABLE public.knowledge_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.knowledge_sources TO authenticated;
GRANT ALL ON public.knowledge_sources TO service_role;
ALTER TABLE public.knowledge_sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read active sources" ON public.knowledge_sources
  FOR SELECT TO authenticated USING (is_active);

CREATE TABLE public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 8000),
  source_ids uuid[] NOT NULL DEFAULT '{}',
  needs_human boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_messages_user_created_idx ON public.chat_messages (user_id, created_at);
GRANT SELECT, INSERT, DELETE ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own messages" ON public.chat_messages
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Users insert own user messages" ON public.chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND role = 'user' AND source_ids = '{}' AND needs_human = false);
CREATE POLICY "Users delete own messages" ON public.chat_messages
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

INSERT INTO public.knowledge_sources (title, content) VALUES
  ('Guía de entregas', 'En «Mis pedidos» se muestra el estado de cada pedido. El enlace de seguimiento aparece cuando el pedido sale.'),
  ('Protocolo de atención', 'Un asesor revisa el estado del envío antes de autorizar cambios de dirección. También atiende las consultas cuya fecha de entrega la IA no puede confirmar.');