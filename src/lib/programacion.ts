import { supabase } from './supabase';
import type { ProgramacionData, ProgramacionTipo } from '../types/sesion';

const LOCAL_STORAGE_KEY = 'seneca_programacion_sesiones_v1';

interface LocalProgramacionCache {
  data: ProgramacionData;
  pendingSync: boolean;
}

const EMPTY_PROGRAMACION: ProgramacionData = {
  mensual: {},
  semanal: {},
};

function normalizeAspectos(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
}

function readLocalCache(): LocalProgramacionCache {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return { data: { mensual: {}, semanal: {} }, pendingSync: false };
    }
    const parsed = JSON.parse(raw);
    const rawData = parsed?.data ?? parsed;
    return {
      data: {
        mensual: rawData?.mensual && typeof rawData.mensual === 'object' ? rawData.mensual : {},
        semanal: rawData?.semanal && typeof rawData.semanal === 'object' ? rawData.semanal : {},
      },
      pendingSync: Boolean(parsed?.pendingSync),
    };
  } catch {
    return { data: { mensual: {}, semanal: {} }, pendingSync: false };
  }
}

function writeLocalCache(data: ProgramacionData, pendingSync: boolean) {
  try {
    const payload: LocalProgramacionCache = { data, pendingSync };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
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
    message.includes('programacion_sesiones') && (message.includes('does not exist') || message.includes('could not find'))
  );
}

export async function fetchProgramacion(): Promise<{
  data: ProgramacionData;
  usingLocalFallback: boolean;
}> {
  const { data: rows, error } = await supabase
    .from('programacion_sesiones')
    .select('tipo, periodo, aspectos');

  if (error) {
    if (isMissingTableError(error)) {
      const local = readLocalCache();
      return { data: local.data, usingLocalFallback: true };
    }
    console.error('Error cargando programación:', error);
    const local = readLocalCache();
    return { data: local.data, usingLocalFallback: true };
  }

  const result: ProgramacionData = {
    mensual: {},
    semanal: {},
  };

  for (const row of rows || []) {
    const aspectos = normalizeAspectos(row.aspectos);
    if (aspectos.length === 0) continue;
    if (row.tipo === 'mensual') {
      result.mensual[row.periodo] = aspectos;
    } else if (row.tipo === 'semanal') {
      result.semanal[row.periodo] = aspectos;
    }
  }

  // Si había cambios locales pendientes de sincronizar y la tabla ya existe, sincronizarlos
  const local = readLocalCache();
  if (local.pendingSync) {
    const toUpsert: Array<{ tipo: ProgramacionTipo; periodo: string; aspectos: string[]; updated_at: string }> = [];
    const now = new Date().toISOString();

    for (const [periodo, aspectos] of Object.entries(local.data.mensual)) {
      if (aspectos.length > 0 && !result.mensual[periodo]) {
        result.mensual[periodo] = aspectos;
        toUpsert.push({ tipo: 'mensual', periodo, aspectos, updated_at: now });
      }
    }
    for (const [periodo, aspectos] of Object.entries(local.data.semanal)) {
      if (aspectos.length > 0 && !result.semanal[periodo]) {
        result.semanal[periodo] = aspectos;
        toUpsert.push({ tipo: 'semanal', periodo, aspectos, updated_at: now });
      }
    }

    if (toUpsert.length > 0) {
      await supabase
        .from('programacion_sesiones')
        .upsert(toUpsert, { onConflict: 'tipo,periodo' });
    }
  }

  writeLocalCache(result, false);
  return { data: result, usingLocalFallback: false };
}

export async function saveProgramacionPeriodo(
  tipo: ProgramacionTipo,
  periodo: string,
  aspectos: string[],
  currentData: ProgramacionData
): Promise<{ nextData: ProgramacionData; usingLocalFallback: boolean }> {
  const cleaned = aspectos.map((a) => a.trim()).filter(Boolean);

  const nextData: ProgramacionData = {
    mensual: { ...currentData.mensual },
    semanal: { ...currentData.semanal },
  };

  if (cleaned.length > 0) {
    nextData[tipo][periodo] = cleaned;
  } else {
    delete nextData[tipo][periodo];
  }

  let dbError: any = null;
  if (cleaned.length > 0) {
    const { error } = await supabase
      .from('programacion_sesiones')
      .upsert(
        {
          tipo,
          periodo,
          aspectos: cleaned,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'tipo,periodo' }
      );
    dbError = error;
  } else {
    const { error } = await supabase
      .from('programacion_sesiones')
      .delete()
      .eq('tipo', tipo)
      .eq('periodo', periodo);
    dbError = error;
  }

  if (dbError) {
    if (isMissingTableError(dbError)) {
      writeLocalCache(nextData, true);
      return { nextData, usingLocalFallback: true };
    }
    throw dbError;
  }

  writeLocalCache(nextData, false);
  return { nextData, usingLocalFallback: false };
}

export function getEmptyProgramacion(): ProgramacionData {
  return {
    mensual: { ...EMPTY_PROGRAMACION.mensual },
    semanal: { ...EMPTY_PROGRAMACION.semanal },
  };
}
