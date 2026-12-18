export interface JugadorSesion {
  id: string;
  nombre: string;
  disponible: boolean;
  manual?: boolean;
}

export interface TareaSesion {
  id: string;
  titulo: string;
  tiempo: string;
  equipos: string;
  descripcion: string;
  variables: string;
  reinicios?: string;
  puntuaciones?: string;
  referencias_atencionales?: string;
  responsabilidades?: string;
  roles: string;
  reflexion: string;
  objetivo_individual?: string;
  imagen_url: string; // Base64 or uploaded URL
}

export interface MaterialSesion {
  balones: number;
  petos1: number;
  petos2: number;
  petos3: number;
  conos: number;
  aros: number;
  bancos: number;
  fitball: number;
  picas: number;
  porterias: number;
}

export interface ObjetivosSesion {
  tecnicos: string;
  tacticos: string;
  fisicos: string;
}

export interface CabeceraSesion {
  objetivo: string;
  principios: string;
  microcicloNum: string;
  fecha: string;
  hora: string;
  sesionNum: string;
}

export interface SesionIndividual {
  id: string;
  nombres: string;
  video: boolean;
  entrenamiento: boolean;
  charla: boolean;
}

export interface DatosDisenoSesion {
  cabecera: CabeceraSesion;
  material: MaterialSesion;
  tareas: TareaSesion[];
  jugadores: JugadorSesion[];
  sesionesIndividuales: SesionIndividual[];
  kpis?: string;
  aspectosIncidir?: string;
  aspectosTecnicosMes?: string[];
  aspectosPsicologicosSemana?: string[];
}

export type ProgramacionTipo = 'mensual' | 'semanal';

export interface ProgramacionItem {
  id?: string;
  tipo: ProgramacionTipo;
  periodo: string; // 'YYYY-MM' para mensual, 'YYYY-MM-DD' (lunes) para semanal
  aspectos: string[];
}

export interface ProgramacionData {
  mensual: Record<string, string[]>;
  semanal: Record<string, string[]>;
}
