-- setup_programacion.sql
-- Tabla para almacenar la programación de aspectos técnicos (por mes) y aspectos psicológicos (por semana)

CREATE TABLE IF NOT EXISTS public.programacion_sesiones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL CHECK (tipo IN ('mensual', 'semanal')),
  periodo text NOT NULL, -- 'YYYY-MM' para mensual (ej: '2026-12'), 'YYYY-MM-DD' (lunes de la semana) para semanal (ej: '2026-12-14')
  aspectos jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE (tipo, periodo)
);

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.programacion_sesiones ENABLE ROW LEVEL SECURITY;

-- Políticas públicas (consistente con el resto de tablas de la aplicación)
CREATE POLICY "Lectura pública de programacion_sesiones"
  ON public.programacion_sesiones FOR SELECT
  USING (true);

CREATE POLICY "Inserción pública de programacion_sesiones"
  ON public.programacion_sesiones FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Actualización pública de programacion_sesiones"
  ON public.programacion_sesiones FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Eliminación pública de programacion_sesiones"
  ON public.programacion_sesiones FOR DELETE
  USING (true);
