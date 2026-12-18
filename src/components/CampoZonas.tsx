import { ArrowRight } from 'lucide-react';
import {
  ZONA_STYLES,
  getZonaMeta,
  type ZonaCampo,
} from '../lib/modeloJuegoMomentos';

export function MiniCampoZona({
  zona,
  size = 'md',
}: {
  zona?: ZonaCampo;
  size?: 'sm' | 'md';
}) {
  const id: ZonaCampo = zona && ZONA_STYLES[zona] ? zona : 'general';
  const fill = ZONA_STYLES[id].miniFill;
  const dims = size === 'sm' ? 'w-9 h-6' : 'w-12 h-7';

  return (
    <svg
      viewBox="0 0 90 54"
      className={`${dims} shrink-0 rounded-[5px] overflow-hidden border border-white/20 shadow-xs`}
      aria-hidden="true"
    >
      {/* Césped base */}
      <rect x="0" y="0" width="90" height="54" fill="#14532d" />
      <rect x="15" y="0" width="15" height="54" fill="#166534" fillOpacity="0.45" />
      <rect x="45" y="0" width="15" height="54" fill="#166534" fillOpacity="0.45" />
      <rect x="75" y="0" width="15" height="54" fill="#166534" fillOpacity="0.45" />

      {/* Zona resaltada */}
      {id === 'iniciacion' && (
        <rect x="2" y="2" width="28.6" height="50" fill={fill} fillOpacity="0.55" />
      )}
      {id === 'creacion' && (
        <rect x="30.6" y="2" width="28.8" height="50" fill={fill} fillOpacity="0.55" />
      )}
      {id === 'finalizacion' && (
        <rect x="59.4" y="2" width="28.6" height="50" fill={fill} fillOpacity="0.55" />
      )}
      {id === 'general' && (
        <rect x="2" y="2" width="86" height="50" fill={fill} fillOpacity="0.35" />
      )}

      {/* Líneas del campo */}
      <g stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.3" fill="none">
        <rect x="2" y="2" width="86" height="50" />
        <line x1="45" y1="2" x2="45" y2="52" />
        <circle cx="45" cy="27" r="7.5" />
        <rect x="2" y="13" width="12" height="28" />
        <rect x="76" y="13" width="12" height="28" />
      </g>

      {/* Divisiones de tercios */}
      <g stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 2">
        <line x1="30.6" y1="2" x2="30.6" y2="52" />
        <line x1="59.4" y1="2" x2="59.4" y2="52" />
      </g>
    </svg>
  );
}

interface CampoZonasInteractivoProps {
  mode: 'filter' | 'select';
  selectedZona: ZonaCampo | 'todas';
  onSelectZona: (zona: ZonaCampo | 'todas') => void;
  counts?: Record<ZonaCampo, number>;
  compact?: boolean;
}

const THREE_ZONES: ZonaCampo[] = ['iniciacion', 'creacion', 'finalizacion'];

export function CampoZonasInteractivo({
  mode,
  selectedZona,
  onSelectZona,
  counts,
  compact = false,
}: CampoZonasInteractivoProps) {
  const totalCount = counts
    ? counts.iniciacion + counts.creacion + counts.finalizacion + counts.general
    : 0;

  return (
    <div className="space-y-3">
      {/* Campo de fútbol visual con las 3 zonas */}
      <div className="relative rounded-2xl overflow-hidden border border-emerald-700/60 dark:border-emerald-500/30 shadow-md select-none bg-[#124b28]">
        {/* Rayas de césped + líneas SVG de fondo */}
        <svg
          viewBox="0 0 600 220"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Rayas alternas del césped */}
          <rect x="0" y="0" width="600" height="220" fill="#134e2a" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={i * 100}
              y="0"
              width="50"
              height="220"
              fill="#166534"
              fillOpacity="0.45"
            />
          ))}

          {/* Líneas del campo */}
          <g stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2" fill="none">
            {/* Borde exterior */}
            <rect x="10" y="10" width="580" height="200" rx="2" />
            {/* Línea de medio campo */}
            <line x1="300" y1="10" x2="300" y2="210" />
            {/* Círculo central */}
            <circle cx="300" cy="110" r="34" />
            <circle cx="300" cy="110" r="2.5" fill="#ffffff" fillOpacity="0.6" />
            {/* Área izquierda (Propia) */}
            <rect x="10" y="46" width="76" height="128" />
            <rect x="10" y="76" width="28" height="68" />
            <path d="M 86 84 A 30 30 0 0 1 86 136" />
            {/* Área derecha (Rival) */}
            <rect x="514" y="46" width="76" height="128" />
            <rect x="562" y="76" width="28" height="68" />
            <path d="M 514 84 A 30 30 0 0 0 514 136" />
          </g>

          {/* Divisiones de los 3 tercios del campo */}
          <g stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="6 6">
            <line x1="200" y1="10" x2="200" y2="210" />
            <line x1="400" y1="10" x2="400" y2="210" />
          </g>
        </svg>

        {/* Capa interactiva de los 3 tercios */}
        <div
          className={`relative z-10 grid grid-cols-3 ${
            compact ? 'min-h-[118px]' : 'min-h-[148px] sm:min-h-[168px]'
          }`}
        >
          {THREE_ZONES.map((zonaId, idx) => {
            const meta = getZonaMeta(zonaId);
            const styles = ZONA_STYLES[zonaId];
            const isSelected = selectedZona === zonaId;
            const count = counts?.[zonaId] ?? 0;

            return (
              <button
                key={zonaId}
                type="button"
                onClick={() => {
                  if (mode === 'filter' && isSelected) {
                    onSelectZona('todas');
                  } else {
                    onSelectZona(zonaId);
                  }
                }}
                className={`relative flex flex-col items-center justify-center text-center p-2.5 sm:p-4 transition-all duration-200 cursor-pointer ${
                  isSelected ? styles.pitchActive : styles.pitchHover
                } ${idx > 0 ? 'border-l border-white/15' : ''}`}
              >
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-1.5 ${
                    isSelected
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'bg-black/45 text-white/95 backdrop-blur-xs border border-white/15'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${styles.dot}`} />
                  {meta.shortLabel}
                </span>

                {!compact && (
                  <span className="text-[11px] text-white/85 font-medium drop-shadow-xs hidden sm:block">
                    {meta.sublabel}
                  </span>
                )}

                {mode === 'filter' && (
                  <span
                    className={`mt-2 px-2.5 py-0.5 rounded-lg text-xs font-extrabold backdrop-blur-xs border ${
                      count > 0
                        ? 'bg-black/55 text-white border-white/25'
                        : 'bg-black/30 text-white/60 border-white/10'
                    }`}
                  >
                    {count} {count === 1 ? 'acción' : 'acciones'}
                  </span>
                )}

                {mode === 'select' && isSelected && (
                  <span className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-white bg-black/50 px-2 py-0.5 rounded-full">
                    Seleccionada
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Barra inferior de orientación del ataque */}
        <div className="relative z-10 flex items-center justify-between px-3 py-1.5 bg-black/45 text-[10px] sm:text-[11px] font-semibold text-white/80 border-t border-white/10">
          <span>Portería Propia</span>
          <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
            Dirección de ataque
            <ArrowRight size={12} />
          </span>
          <span>Portería Rival</span>
        </div>
      </div>

      {/* Botones complementarios debajo del campo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'filter' && (
            <button
              type="button"
              onClick={() => onSelectZona('todas')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                selectedZona === 'todas'
                  ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-900 dark:border-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
            >
              <span>Todas las zonas</span>
              <span className="opacity-75">({totalCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (mode === 'filter' && selectedZona === 'general') {
                onSelectZona('todas');
              } else {
                onSelectZona('general');
              }
            }}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              selectedZona === 'general'
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:border-red-400'
            }`}
          >
            <MiniCampoZona zona="general" size="sm" />
            <span>Todo el campo</span>
            {mode === 'filter' && counts && (
              <span className="opacity-80">({counts.general})</span>
            )}
          </button>
        </div>

        {mode === 'filter' && (
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Pulsa una zona del campo para filtrar sus acciones
          </p>
        )}
      </div>
    </div>
  );
}
