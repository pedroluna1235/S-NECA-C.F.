-- setup_modelo_juego_momentos.sql
-- Tabla para el apartado Modelo de Juego (Momentos del juego y sus acciones con descripción, imagen y vídeo de YouTube)

CREATE TABLE IF NOT EXISTS public.modelo_juego_momentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  orden integer NOT NULL DEFAULT 0,
  acciones jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.modelo_juego_momentos ENABLE ROW LEVEL SECURITY;

-- Políticas públicas (consistente con el resto de tablas de la aplicación)
CREATE POLICY "Lectura pública de modelo_juego_momentos"
  ON public.modelo_juego_momentos FOR SELECT
  USING (true);

CREATE POLICY "Inserción pública de modelo_juego_momentos"
  ON public.modelo_juego_momentos FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Actualización pública de modelo_juego_momentos"
  ON public.modelo_juego_momentos FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Eliminación pública de modelo_juego_momentos"
  ON public.modelo_juego_momentos FOR DELETE
  USING (true);
