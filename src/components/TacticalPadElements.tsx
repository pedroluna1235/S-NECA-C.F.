import { useId } from 'react';
import { type TeamKit, type TokenDisplayMode } from '../lib/tacticalKits';

/**
 * Exact TacticalPad-style football pitch SVG:
 * - Alternating vertical mowed olive-green turf stripes across full canvas + margins
 * - Crisp white lines: touchlines, halfway line, center circle/spot, corner arcs,
 *   penalty boxes, goal areas, penalty spots, penalty arcs ("D"), and 3D-style netted goals
 */
export function TacticalPadPitchSVG() {
  const idPrefix = useId().replace(/:/g, '');
  const stripeCount = 18;
  const stripeWidth = 1000 / stripeCount;

  return (
    <svg
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        {/* Subtle net mesh pattern for both goals */}
        <pattern
          id={`${idPrefix}-goal-net`}
          width="5.5"
          height="5.5"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 5.5 0 L 0 0 0 5.5"
            fill="none"
            stroke="rgba(255,255,255,0.58)"
            strokeWidth="0.9"
          />
        </pattern>

        {/* Soft edge vignette for realistic broadcast turf depth */}
        <radialGradient id={`${idPrefix}-turf-vignette`} cx="50%" cy="50%" r="72%">
          <stop offset="60%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.12)" />
        </radialGradient>
      </defs>

      {/* Base grass */}
      <rect x="0" y="0" width="1000" height="600" fill="#77AA45" />

      {/* Alternating vertical mowed grass stripes (full bleed including margins, matching TacticalPad) */}
      {Array.from({ length: stripeCount }).map((_, idx) => (
        <rect
          key={idx}
          x={idx * stripeWidth}
          y="0"
          width={stripeWidth + 0.5}
          height="600"
          fill={idx % 2 === 0 ? '#78AC45' : '#6D9F3D'}
        />
      ))}

      {/* Subtle turf depth gradient */}
      <rect x="0" y="0" width="1000" height="600" fill={`url(#${idPrefix}-turf-vignette)`} />

      {/* Very subtle center watermark (TacticalPad tonal touch) */}
      <g opacity="0.06" fill="none" stroke="#1a2e05" strokeWidth="3">
        <circle cx="500" cy="300" r="56" />
        <polygon points="500,268 528,288 518,322 482,322 472,288" fill="#1a2e05" />
      </g>

      {/* Pitch white markings */}
      <g
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.95"
      >
        {/* Outer touchlines & goal lines */}
        <rect x="105" y="34" width="790" height="532" />

        {/* Halfway line */}
        <line x1="500" y1="34" x2="500" y2="566" />

        {/* Center circle & center spot */}
        <circle cx="500" cy="300" r="70" />
        <circle cx="500" cy="300" r="4.2" fill="#FFFFFF" stroke="none" />

        {/* Four corner arcs */}
        <path d="M 105 47 A 13 13 0 0 0 118 34" />
        <path d="M 882 34 A 13 13 0 0 0 895 47" />
        <path d="M 105 553 A 13 13 0 0 1 118 566" />
        <path d="M 882 566 A 13 13 0 0 1 895 553" />

        {/* Left Penalty Area & Goal Area */}
        <rect x="105" y="134" width="124" height="332" />
        <rect x="105" y="224" width="44" height="152" />
        <circle cx="190" cy="300" r="3.6" fill="#FFFFFF" stroke="none" />
        {/* Left Penalty Arc (D) */}
        <path d="M 229 246.75 A 66 66 0 0 1 229 353.25" />

        {/* Right Penalty Area & Goal Area */}
        <rect x="771" y="134" width="124" height="332" />
        <rect x="851" y="224" width="44" height="152" />
        <circle cx="810" cy="300" r="3.6" fill="#FFFFFF" stroke="none" />
        {/* Right Penalty Arc (D) */}
        <path d="M 771 246.75 A 66 66 0 0 0 771 353.25" />
      </g>

      {/* Left Goal with TacticalPad-style White Net */}
      <g>
        {/* Soft shadow */}
        <polygon
          points="105,254 81,260 81,340 105,346"
          fill="rgba(0,0,0,0.16)"
        />
        {/* Net body */}
        <polygon
          points="105,252 80,258 80,342 105,348"
          fill={`url(#${idPrefix}-goal-net)`}
          stroke="rgba(255,255,255,0.88)"
          strokeWidth="1.6"
        />
        {/* Rear net stanchion line */}
        <line x1="80" y1="258" x2="80" y2="342" stroke="#FFFFFF" strokeWidth="2" opacity="0.85" />
        {/* Front goalposts & crossbar */}
        <line x1="105" y1="252" x2="105" y2="348" stroke="#FFFFFF" strokeWidth="3.8" />
        <circle cx="105" cy="252" r="2.6" fill="#FFFFFF" />
        <circle cx="105" cy="348" r="2.6" fill="#FFFFFF" />
      </g>

      {/* Right Goal with TacticalPad-style White Net */}
      <g>
        {/* Soft shadow */}
        <polygon
          points="895,254 919,260 919,340 895,346"
          fill="rgba(0,0,0,0.16)"
        />
        {/* Net body */}
        <polygon
          points="895,252 920,258 920,342 895,348"
          fill={`url(#${idPrefix}-goal-net)`}
          stroke="rgba(255,255,255,0.88)"
          strokeWidth="1.6"
        />
        {/* Rear net stanchion line */}
        <line x1="920" y1="258" x2="920" y2="342" stroke="#FFFFFF" strokeWidth="2" opacity="0.85" />
        {/* Front goalposts & crossbar */}
        <line x1="895" y1="252" x2="895" y2="348" stroke="#FFFFFF" strokeWidth="3.8" />
        <circle cx="895" cy="252" r="2.6" fill="#FFFFFF" />
        <circle cx="895" cy="348" r="2.6" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

interface TacticalJerseyProps {
  kit: TeamKit;
  isGoalkeeper?: boolean;
  crestUrl?: string | null;
  teamInitials: string;
  displayMode: TokenDisplayMode;
  playerNumber?: number;
}

/**
 * Renders a TacticalPad-style player token:
 * - 'jersey_crest': Shaded football jersey in club's representative colors + club crest on chest
 * - 'jersey': Shaded football jersey in club's representative colors
 * - 'crest': Circular club crest badge ringed in the club's representative colors
 */
export function TacticalPlayerTokenVisual({
  kit,
  isGoalkeeper = false,
  crestUrl,
  teamInitials,
  displayMode,
  playerNumber,
}: TacticalJerseyProps) {
  const uid = useId().replace(/:/g, '');
  const primary = isGoalkeeper ? kit.gkPrimary : kit.primary;
  const secondary = isGoalkeeper ? kit.gkSecondary : kit.secondary;
  const collar = isGoalkeeper ? kit.gkSecondary : kit.collar;
  const pattern = isGoalkeeper ? 'solid' : kit.pattern;

  // Mode: Pure Club Crest Token
  if (displayMode === 'crest') {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none select-none">
        <div
          className="w-[88%] h-[88%] rounded-full flex items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.45)] overflow-hidden bg-white"
          style={{
            borderWidth: '3px',
            borderStyle: 'solid',
            borderColor: primary,
            boxShadow: `0 0 0 1.5px ${secondary}, 0 4px 10px rgba(0,0,0,0.45)`,
          }}
        >
          {crestUrl ? (
            <img
              src={crestUrl}
              alt={teamInitials}
              draggable={false}
              className="w-[82%] h-[82%] object-contain"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center font-black text-[10px] sm:text-xs"
              style={{
                backgroundColor: primary,
                color: secondary === primary ? '#FFFFFF' : secondary,
              }}
            >
              {teamInitials}
            </div>
          )}
        </div>
        {isGoalkeeper ? (
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 py-[0.5px] rounded bg-neutral-900 text-[8px] font-black text-amber-300 border border-white/70 leading-none shadow">
            POR
          </span>
        ) : playerNumber !== undefined ? (
          <span className="absolute -bottom-1 right-0 w-4 h-4 rounded-full bg-neutral-900/90 text-[8px] font-black text-white border border-white/80 flex items-center justify-center leading-none shadow">
            {playerNumber}
          </span>
        ) : null}
      </div>
    );
  }

  // Mode: TacticalPad Shaded Football Jersey ('jersey' or 'jersey_crest')
  const shirtPath =
    'M 32 14 Q 50 22 68 14 L 84 20 L 96 42 L 80 51 L 73 39 L 73 91 Q 50 95 27 91 L 27 39 L 20 51 L 4 42 L 16 20 Z';

  return (
    <div className="relative w-full h-full flex items-center justify-center pointer-events-none select-none">
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full overflow-visible drop-shadow-[0_4px_4px_rgba(0,0,0,0.38)]"
      >
        <defs>
          <clipPath id={`${uid}-shirt-clip`}>
            <path d={shirtPath} />
          </clipPath>
          {/* Realistic fabric lighting & depth (TacticalPad look) */}
          <linearGradient id={`${uid}-fabric-light`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.24)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
          </linearGradient>
          <linearGradient id={`${uid}-vertical-shade`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="75%" stopColor="rgba(0,0,0,0.02)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
          </linearGradient>
        </defs>

        {/* Shirt fill & club pattern clipped inside silhouette */}
        <g clipPath={`url(#${uid}-shirt-clip)`}>
          {/* Base primary color */}
          <rect x="0" y="0" width="100" height="100" fill={primary} />

          {/* Vertical stripes (e.g., Séneca C.F., Córdoba, Betis, Málaga) */}
          {pattern === 'vertical_stripes' && (
            <g fill={secondary}>
              <rect x="27" y="10" width="11" height="88" />
              <rect x="44.5" y="10" width="11" height="88" />
              <rect x="62" y="10" width="11" height="88" />
            </g>
          )}

          {/* Chest band (like Elche CF in TacticalPad image!) */}
          {pattern === 'chest_band' && (
            <rect x="20" y="34" width="60" height="20" fill={secondary} />
          )}

          {/* Center vertical stripe (like the red-white shirt in TacticalPad image!) */}
          {pattern === 'center_stripe' && (
            <rect x="43" y="12" width="14" height="84" fill={secondary} />
          )}

          {/* Half and half */}
          {pattern === 'half_split' && (
            <rect x="50" y="0" width="50" height="100" fill={secondary} />
          )}

          {/* Horizontal stripes */}
          {pattern === 'horizontal_stripes' && (
            <g fill={secondary}>
              <rect x="0" y="25" width="100" height="12" />
              <rect x="0" y="49" width="100" height="12" />
              <rect x="0" y="73" width="100" height="12" />
            </g>
          )}

          {/* Sleeve cuffs accent */}
          <path d="M 4 38 L 21 48 L 19 53 L 2 43 Z" fill={collar} opacity="0.85" />
          <path d="M 96 38 L 79 48 L 81 53 L 98 43 Z" fill={collar} opacity="0.85" />

          {/* Subtle arm seam shadows */}
          <line x1="27" y1="22" x2="27" y2="42" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" />
          <line x1="73" y1="22" x2="73" y2="42" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" />

          {/* Fabric 3D shading overlays */}
          <rect x="0" y="0" width="100" height="100" fill={`url(#${uid}-fabric-light)`} />
          <rect x="0" y="0" width="100" height="100" fill={`url(#${uid}-vertical-shade)`} />
        </g>

        {/* Crew-neck collar opening */}
        <path
          d="M 34 14 Q 50 24 66 14 Q 50 19 34 14 Z"
          fill="#1f2937"
          opacity="0.45"
        />
        <path
          d="M 33 14 Q 50 24 67 14"
          fill="none"
          stroke={collar}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Subtle crisp outline so white kits stay legible on bright turf */}
        <path
          d={shirtPath}
          fill="none"
          stroke="rgba(0,0,0,0.28)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>

      {/* Miniature Club Crest on chest when in 'jersey_crest' mode */}
      {displayMode === 'jersey_crest' && crestUrl && (
        <div
          className="absolute top-[34%] left-1/2 -translate-x-1/2 w-[38%] h-[38%] rounded-full bg-white/90 p-[1.5px] shadow-sm flex items-center justify-center border border-black/15"
        >
          <img
            src={crestUrl}
            alt=""
            draggable={false}
            className="w-full h-full object-contain"
          />
        </div>
      )}

      {/* Subtle GK label badge */}
      {isGoalkeeper && (
        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 py-[0.5px] rounded bg-neutral-950/90 text-[7.5px] font-black text-white border border-white/60 leading-none shadow-sm tracking-tight">
          POR
        </span>
      )}
    </div>
  );
}

/**
 * Classic realistic shaded soccer ball SVG (TacticalPad style)
 */
export function TacticalBallSVG() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] pointer-events-none select-none"
    >
      <defs>
        <radialGradient id={`${uid}-ball-shade`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#E5E7EB" />
          <stop offset="100%" stopColor="#9CA3AF" />
        </radialGradient>
        <clipPath id={`${uid}-ball-clip`}>
          <circle cx="50" cy="50" r="46" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="46" fill={`url(#${uid}-ball-shade)`} stroke="#1F2937" strokeWidth="3" />
      <g clipPath={`url(#${uid}-ball-clip)`} fill="#18181B" stroke="#374151" strokeWidth="1.5">
        {/* Center pentagon */}
        <polygon points="50,31 68,44 61,65 39,65 32,44" />
        {/* Surrounding edge pentagons */}
        <polygon points="50,2 65,12 60,20 40,20 35,12" />
        <polygon points="94,35 82,42 84,58 98,55" />
        <polygon points="6,35 18,42 16,58 2,55" />
        <polygon points="75,92 66,78 78,70 92,82" />
        <polygon points="25,92 34,78 22,70 8,82" />
        {/* Seam lines */}
        <path
          d="M 50 31 L 50 18 M 68 44 L 83 43 M 32 44 L 17 43 M 61 65 L 68 78 M 39 65 L 32 78"
          fill="none"
          stroke="#4B5563"
          strokeWidth="2.2"
        />
      </g>
      {/* Glossy highlight */}
      <ellipse cx="36" cy="28" rx="14" ry="8" fill="rgba(255,255,255,0.45)" transform="rotate(-25 36 28)" />
    </svg>
  );
}

interface TacticalSideBadgePanelProps {
  side: 'left' | 'right';
  teamName: string;
  crestUrl: string | null;
  kit: TeamKit;
  isActive: boolean;
  onClick: () => void;
}

/**
 * Authentic TacticalPad side crest widget (mounted in the left & right green margins):
 * - Dark graphite pill with direction arrows (>> / <<)
 * - Framed white crest box with team logo
 * - Mini tactical formation icon at bottom (opens team kit & F7 formation drawer)
 */
export function TacticalSideBadgePanel({
  side,
  teamName,
  crestUrl,
  kit,
  isActive,
  onClick,
}: TacticalSideBadgePanelProps) {
  const initials = teamName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={`Configurar equipación y sistema F7 de ${teamName}`}
      className={`group w-full flex flex-col items-center rounded-xl bg-[#2f3337]/95 border p-[3px] transition-all shadow-[0_6px_16px_rgba(0,0,0,0.38)] backdrop-blur-xs select-none cursor-pointer ${
        isActive
          ? 'border-amber-400 ring-2 ring-amber-400/60 scale-105'
          : 'border-white/15 hover:border-white/40 hover:scale-[1.03]'
      }`}
    >
      {/* Direction Chevrons (TacticalPad >> / <<) */}
      <div className="w-full flex items-center justify-center py-0.5 text-white/95 font-black text-[11px] sm:text-xs leading-none tracking-tighter">
        {side === 'left' ? '»' : '«'}
      </div>

      {/* Framed Team Crest Tile */}
      <div
        className="w-full aspect-[4/5] rounded-lg bg-white flex items-center justify-center overflow-hidden p-1 shadow-inner relative"
        style={{
          border: `2px solid ${kit.primary === '#FFFFFF' ? kit.secondary : kit.primary}`,
        }}
      >
        {crestUrl ? (
          <img
            src={crestUrl}
            alt={teamName}
            draggable={false}
            className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full rounded flex items-center justify-center font-black text-[10px] sm:text-xs"
            style={{
              backgroundColor: kit.primary,
              color: kit.secondary === kit.primary ? '#FFFFFF' : kit.secondary,
            }}
          >
            {initials || 'EQ'}
          </div>
        )}
      </div>

      {/* Mini Tactical Pitch Icon (TacticalPad bottom button) */}
      <div className="w-full flex items-center justify-center py-1 text-white/80 group-hover:text-white transition-colors">
        <svg viewBox="0 0 28 18" className="w-5 h-3.5 sm:w-6 sm:h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="1.5" y="1.5" width="25" height="15" rx="2" />
          <line x1="14" y1="1.5" x2="14" y2="16.5" />
          <circle cx="14" cy="9" r="3" />
          <circle cx="7" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="7" cy="12.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="21" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="21" cy="12.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      </div>
    </button>
  );
}
