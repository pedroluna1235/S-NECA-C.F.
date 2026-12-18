-- setup_pizarra_tactica.sql
-- Tabla para guardar las posiciones de las fichas de la Pizarra Táctica (Fútbol 7) por partido

CREATE TABLE IF NOT EXISTS public.pizarra_tactica (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partido_id uuid NOT NULL UNIQUE REFERENCES public.partidos(id) ON DELETE CASCADE,
  fichas_rojas jsonb NOT NULL DEFAULT '[]'::jsonb,
  fichas_negras jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Exponer la tabla a la Data API de Supabase
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.pizarra_tactica TO anon, authenticated;

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.pizarra_tactica ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso (consistentes con el resto de tablas de la aplicación)
DROP POLICY IF EXISTS "Lectura pública de pizarra_tactica" ON public.pizarra_tactica;
CREATE POLICY "Lectura pública de pizarra_tactica"
  ON public.pizarra_tactica
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Inserción pública de pizarra_tactica" ON public.pizarra_tactica;
CREATE POLICY "Inserción pública de pizarra_tactica"
  ON public.pizarra_tactica
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Actualización pública de pizarra_tactica" ON public.pizarra_tactica;
CREATE POLICY "Actualización pública de pizarra_tactica"
  ON public.pizarra_tactica
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Eliminación pública de pizarra_tactica" ON public.pizarra_tactica;
CREATE POLICY "Eliminación pública de pizarra_tactica"
  ON public.pizarra_tactica
  FOR DELETE
  TO anon, authenticated
  USING (true);
