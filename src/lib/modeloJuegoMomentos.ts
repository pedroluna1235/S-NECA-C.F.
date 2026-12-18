import { supabase } from './supabase';

export type ZonaCampo = 'iniciacion' | 'creacion' | 'finalizacion' | 'general';

export const ZONAS_CAMPO: Array<{
  id: ZonaCampo;
  label: string;
  shortLabel: string;
  sublabel: string;
}> = [
  {
    id: 'iniciacion',
    label: 'Zona de Iniciación',
    shortLabel: 'Iniciación',
    sublabel: '1/3 Propio · Salida / Bloque bajo',
  },
  {
    id: 'creacion',
    label: 'Zona de Creación',
    shortLabel: 'Creación',
    sublabel: '1/3 Medio · Progresión / Bloque medio',
  },
  {
    id: 'finalizacion',
    label: 'Zona de Finalización',
    shortLabel: 'Finalización',
    sublabel: '1/3 Rival · Ataque / Bloque alto',
  },
  {
    id: 'general',
    label: 'Todo el campo',
    shortLabel: 'Todo el campo',
    sublabel: 'Comportamiento global del momento',
  },
];

export const ZONA_STYLES: Record<
  ZonaCampo,
  {
    badge: string;
    dot: string;
    headerBg: string;
    headerBorder: string;
    accentText: string;
    pitchActive: string;
    pitchHover: string;
    miniFill: string;
  }
> = {
  iniciacion: {
    badge:
      'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-500/30',
    dot: 'bg-sky-500',
    headerBg: 'bg-sky-50/70 dark:bg-sky-950/30',
    headerBorder: 'border-sky-200 dark:border-sky-500/30',
    accentText: 'text-sky-700 dark:text-sky-400',
    pitchActive:
      'bg-sky-500/35 ring-2 ring-inset ring-sky-300 shadow-[inset_0_0_24px_rgba(56,189,248,0.35)]',
    pitchHover: 'hover:bg-sky-400/20',
    miniFill: '#38bdf8',
  },
  creacion: {
    badge:
      'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30',
    dot: 'bg-amber-500',
    headerBg: 'bg-amber-50/70 dark:bg-amber-950/30',
    headerBorder: 'border-amber-200 dark:border-amber-500/30',
    accentText: 'text-amber-700 dark:text-amber-400',
    pitchActive:
      'bg-amber-500/35 ring-2 ring-inset ring-amber-300 shadow-[inset_0_0_24px_rgba(251,191,36,0.35)]',
    pitchHover: 'hover:bg-amber-400/20',
    miniFill: '#fbbf24',
  },
  finalizacion: {
    badge:
      'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30',
    dot: 'bg-emerald-500',
    headerBg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
    headerBorder: 'border-emerald-200 dark:border-emerald-500/30',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    pitchActive:
      'bg-emerald-500/35 ring-2 ring-inset ring-emerald-300 shadow-[inset_0_0_24px_rgba(52,211,153,0.35)]',
    pitchHover: 'hover:bg-emerald-400/20',
    miniFill: '#34d399',
  },
  general: {
    badge:
      'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/30',
    dot: 'bg-red-500',
    headerBg: 'bg-red-50/60 dark:bg-red-950/25',
    headerBorder: 'border-red-200 dark:border-red-500/30',
    accentText: 'text-red-700 dark:text-red-400',
    pitchActive: 'bg-red-500/30 ring-2 ring-inset ring-red-300',
    pitchHover: 'hover:bg-red-400/20',
    miniFill: '#f87171',
  },
};

export function getZonaMeta(zona?: ZonaCampo) {
  const id: ZonaCampo = zona && ZONA_STYLES[zona] ? zona : 'general';
  return ZONAS_CAMPO.find((z) => z.id === id) || ZONAS_CAMPO[3];
}

export interface AccionModeloJuego {
  id: string;
  titulo: string;
  descripcion: string;
  zona_campo?: ZonaCampo;
  imagen_url: string | null;
  youtube_url: string;
  created_at?: string;
}

export interface MomentoModeloJuego {
  id: string;
  nombre: string;
  orden: number;
  acciones: AccionModeloJuego[];
  created_at?: string;
}

const LOCAL_STORAGE_KEY = 'seneca_modelo_juego_momentos_v1';

interface LocalCache {
  momentos: MomentoModeloJuego[];
  pendingSync: boolean;
}

function readLocalCache(): LocalCache {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return { momentos: [], pendingSync: false };
    const parsed = JSON.parse(raw);
    return {
      momentos: Array.isArray(parsed?.momentos) ? parsed.momentos : [],
      pendingSync: Boolean(parsed?.pendingSync),
    };
  } catch {
    return { momentos: [], pendingSync: false };
  }
}

function writeLocalCache(momentos: MomentoModeloJuego[], pendingSync: boolean) {
  try {
    const payload: LocalCache = { momentos, pendingSync };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

function isMissingTableError(error: any): boolean {
  if (!error) return false;
  const code = String(error.code || '');
  const message = String(error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    code === '404' ||
    (message.includes('modelo_juego_momentos') &&
      (message.includes('does not exist') || message.includes('could not find')))
  );
}

function normalizeMomentos(rows: any[]): MomentoModeloJuego[] {
  return (rows || []).map((row, idx) => ({
    id: String(row.id),
    nombre: String(row.nombre || ''),
    orden: typeof row.orden === 'number' ? row.orden : idx,
    acciones: Array.isArray(row.acciones) ? row.acciones : [],
    created_at: row.created_at,
  }));
}

export async function fetchMomentosModeloJuego(): Promise<{
  momentos: MomentoModeloJuego[];
  usingLocalFallback: boolean;
}> {
  const { data, error } = await supabase
    .from('modelo_juego_momentos')
    .select('*')
    .order('orden', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    if (isMissingTableError(error)) {
      const local = readLocalCache();
      return { momentos: local.momentos, usingLocalFallback: true };
    }
    console.error('Error cargando momentos de modelo de juego:', error);
    const local = readLocalCache();
    return { momentos: local.momentos, usingLocalFallback: true };
  }

  let momentos = normalizeMomentos(data || []);

  // Sincronizar cambios locales pendientes si la tabla acaba de crearse
  const local = readLocalCache();
  if (local.pendingSync && local.momentos.length > 0 && momentos.length === 0) {
    const rowsToInsert = local.momentos.map((m, idx) => ({
      id: m.id,
      nombre: m.nombre,
      orden: idx,
      acciones: m.acciones,
    }));
    const { data: synced, error: syncError } = await supabase
      .from('modelo_juego_momentos')
      .upsert(rowsToInsert, { onConflict: 'id' })
      .select('*');

    if (!syncError && synced) {
      momentos = normalizeMomentos(synced).sort((a, b) => a.orden - b.orden);
    }
  }

  writeLocalCache(momentos, false);
  return { momentos, usingLocalFallback: false };
}

export async function createMomento(
  nombre: string,
  currentMomentos: MomentoModeloJuego[]
): Promise<{ momento: MomentoModeloJuego; momentos: MomentoModeloJuego[]; usingLocalFallback: boolean }> {
  const orden = currentMomentos.length;
  const fallbackItem: MomentoModeloJuego = {
    id: crypto.randomUUID(),
    nombre: nombre.trim(),
    orden,
    acciones: [],
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('modelo_juego_momentos')
    .insert([{ nombre: nombre.trim(), orden, acciones: [] }])
    .select('*')
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      const next = [...currentMomentos, fallbackItem];
      writeLocalCache(next, true);
      return { momento: fallbackItem, momentos: next, usingLocalFallback: true };
    }
    throw error;
  }

  const created = normalizeMomentos([data])[0];
  const next = [...currentMomentos, created];
  writeLocalCache(next, false);
  return { momento: created, momentos: next, usingLocalFallback: false };
}

export async function createMomentosBatch(
  nombres: string[],
  currentMomentos: MomentoModeloJuego[]
): Promise<{ momentos: MomentoModeloJuego[]; usingLocalFallback: boolean }> {
  const startOrder = currentMomentos.length;
  const rows = nombres.map((nombre, i) => ({
    nombre: nombre.trim(),
    orden: startOrder + i,
    acciones: [] as AccionModeloJuego[],
  }));

  const { data, error } = await supabase
    .from('modelo_juego_momentos')
    .insert(rows)
    .select('*');

  if (error) {
    if (isMissingTableError(error)) {
      const localItems: MomentoModeloJuego[] = rows.map((r) => ({
        id: crypto.randomUUID(),
        nombre: r.nombre,
        orden: r.orden,
        acciones: [],
        created_at: new Date().toISOString(),
      }));
      const next = [...currentMomentos, ...localItems];
      writeLocalCache(next, true);
      return { momentos: next, usingLocalFallback: true };
    }
    throw error;
  }

  const created = normalizeMomentos(data || []);
  const next = [...currentMomentos, ...created];
  writeLocalCache(next, false);
  return { momentos: next, usingLocalFallback: false };
}

export async function updateMomento(
  momentoId: string,
  updates: Partial<Pick<MomentoModeloJuego, 'nombre' | 'acciones' | 'orden'>>,
  currentMomentos: MomentoModeloJuego[]
): Promise<{ momentos: MomentoModeloJuego[]; usingLocalFallback: boolean }> {
  const next = currentMomentos.map((m) =>
    m.id === momentoId ? { ...m, ...updates } : m
  );

  const { error } = await supabase
    .from('modelo_juego_momentos')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', momentoId);

  if (error) {
    if (isMissingTableError(error)) {
      writeLocalCache(next, true);
      return { momentos: next, usingLocalFallback: true };
    }
    throw error;
  }

  writeLocalCache(next, false);
  return { momentos: next, usingLocalFallback: false };
}

export async function deleteMomento(
  momentoId: string,
  currentMomentos: MomentoModeloJuego[]
): Promise<{ momentos: MomentoModeloJuego[]; usingLocalFallback: boolean }> {
  const next = currentMomentos.filter((m) => m.id !== momentoId);

  const { error } = await supabase
    .from('modelo_juego_momentos')
    .delete()
    .eq('id', momentoId);

  if (error) {
    if (isMissingTableError(error)) {
      writeLocalCache(next, true);
      return { momentos: next, usingLocalFallback: true };
    }
    throw error;
  }

  writeLocalCache(next, false);
  return { momentos: next, usingLocalFallback: false };
}

export function getYoutubeVideoId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) return match[1];
  }
  return null;
}
