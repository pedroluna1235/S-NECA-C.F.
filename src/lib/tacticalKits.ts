export type JerseyPattern =
  | 'vertical_stripes'
  | 'chest_band'
  | 'center_stripe'
  | 'solid'
  | 'half_split'
  | 'horizontal_stripes';

export type TokenDisplayMode = 'jersey_crest' | 'jersey' | 'crest';

export type F7Formation = '1-2-3-1' | '1-3-2-1' | '1-3-1-2' | '1-2-2-2' | 'sideline';

export interface TeamKit {
  primary: string;
  secondary: string;
  collar: string;
  gkPrimary: string;
  gkSecondary: string;
  pattern: JerseyPattern;
}

export interface TokenPosition {
  id: number;
  x: number;
  y: number;
}

export const SENECA_TEAM_KEY = 'seneca_cf';

export const SENECA_DEFAULT_KIT: TeamKit = {
  primary: '#DC2626',     // Rojo Séneca
  secondary: '#18181B',   // Negro Séneca
  collar: '#FACC15',      // Amarillo/Dorado del escudo
  gkPrimary: '#FACC15',   // Portero amarillo/dorado con detalles negros
  gkSecondary: '#18181B',
  pattern: 'vertical_stripes',
};

export const FALLBACK_RIVAL_KIT: TeamKit = {
  primary: '#FFFFFF',
  secondary: '#15803D',
  collar: '#15803D',
  gkPrimary: '#18181B',
  gkSecondary: '#FFFFFF',
  pattern: 'chest_band',
};

export const JERSEY_PATTERNS: { id: JerseyPattern; label: string }[] = [
  { id: 'vertical_stripes', label: 'Rayas verticales' },
  { id: 'chest_band', label: 'Franja en pecho' },
  { id: 'center_stripe', label: 'Franja vertical' },
  { id: 'solid', label: 'Lisa' },
  { id: 'half_split', label: 'Mitad y mitad' },
  { id: 'horizontal_stripes', label: 'Rayas horizontales' },
];

export const COLOR_SWATCHES = [
  '#FFFFFF',
  '#18181B',
  '#DC2626',
  '#991B1B',
  '#15803D',
  '#16A34A',
  '#1D4ED8',
  '#0EA5E9',
  '#1E3A8A',
  '#FACC15',
  '#EA580C',
  '#7C3AED',
  '#DB2777',
  '#0F766E',
];

interface ClubPreset {
  keywords: string[];
  kit: TeamKit;
}

const CLUB_PRESETS: ClubPreset[] = [
  {
    keywords: ['seneca'],
    kit: SENECA_DEFAULT_KIT,
  },
  {
    keywords: ['cordoba', 'córdoba'],
    kit: {
      primary: '#FFFFFF',
      secondary: '#15803D',
      collar: '#15803D',
      gkPrimary: '#18181B',
      gkSecondary: '#16A34A',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['elche'],
    kit: {
      primary: '#FFFFFF',
      secondary: '#14532D',
      collar: '#14532D',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'chest_band',
    },
  },
  {
    keywords: ['betis'],
    kit: {
      primary: '#16A34A',
      secondary: '#FFFFFF',
      collar: '#16A34A',
      gkPrimary: '#18181B',
      gkSecondary: '#16A34A',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['sevilla'],
    kit: {
      primary: '#FFFFFF',
      secondary: '#DC2626',
      collar: '#DC2626',
      gkPrimary: '#18181B',
      gkSecondary: '#FACC15',
      pattern: 'solid',
    },
  },
  {
    keywords: ['malaga', 'málaga'],
    kit: {
      primary: '#0EA5E9',
      secondary: '#FFFFFF',
      collar: '#0284C7',
      gkPrimary: '#18181B',
      gkSecondary: '#0EA5E9',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['granada'],
    kit: {
      primary: '#DC2626',
      secondary: '#FFFFFF',
      collar: '#DC2626',
      gkPrimary: '#1E3A8A',
      gkSecondary: '#FFFFFF',
      pattern: 'horizontal_stripes',
    },
  },
  {
    keywords: ['cadiz', 'cádiz'],
    kit: {
      primary: '#FACC15',
      secondary: '#1D4ED8',
      collar: '#1D4ED8',
      gkPrimary: '#18181B',
      gkSecondary: '#FACC15',
      pattern: 'solid',
    },
  },
  {
    keywords: ['almeria', 'almería'],
    kit: {
      primary: '#DC2626',
      secondary: '#FFFFFF',
      collar: '#DC2626',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['recreativo', 'huelva'],
    kit: {
      primary: '#1D4ED8',
      secondary: '#FFFFFF',
      collar: '#1D4ED8',
      gkPrimary: '#18181B',
      gkSecondary: '#FACC15',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['jaen', 'jaén'],
    kit: {
      primary: '#FFFFFF',
      secondary: '#7C3AED',
      collar: '#7C3AED',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'chest_band',
    },
  },
  {
    keywords: ['don bosco'],
    kit: {
      primary: '#1D4ED8',
      secondary: '#FFFFFF',
      collar: '#FFFFFF',
      gkPrimary: '#FACC15',
      gkSecondary: '#18181B',
      pattern: 'solid',
    },
  },
  {
    keywords: ['juanin', 'juanín'],
    kit: {
      primary: '#1D4ED8',
      secondary: '#FACC15',
      collar: '#FACC15',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['lucena'],
    kit: {
      primary: '#0EA5E9',
      secondary: '#FFFFFF',
      collar: '#0284C7',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'solid',
    },
  },
  {
    keywords: ['pozoblanco'],
    kit: {
      primary: '#FFFFFF',
      secondary: '#1D4ED8',
      collar: '#1D4ED8',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'solid',
    },
  },
  {
    keywords: ['montilla', 'apedem'],
    kit: {
      primary: '#FACC15',
      secondary: '#1D4ED8',
      collar: '#1D4ED8',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'chest_band',
    },
  },
  {
    keywords: ['puente genil', 'salerm'],
    kit: {
      primary: '#DC2626',
      secondary: '#FFFFFF',
      collar: '#18181B',
      gkPrimary: '#0EA5E9',
      gkSecondary: '#18181B',
      pattern: 'center_stripe',
    },
  },
  {
    keywords: ['salvador allende', 'allende'],
    kit: {
      primary: '#FFFFFF',
      secondary: '#DC2626',
      collar: '#DC2626',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['figueroa', 'alcazar', 'alcázar'],
    kit: {
      primary: '#1D4ED8',
      secondary: '#FFFFFF',
      collar: '#FFFFFF',
      gkPrimary: '#18181B',
      gkSecondary: '#FACC15',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['barcelona', 'barça', 'barca'],
    kit: {
      primary: '#1E3A8A',
      secondary: '#991B1B',
      collar: '#FACC15',
      gkPrimary: '#16A34A',
      gkSecondary: '#18181B',
      pattern: 'vertical_stripes',
    },
  },
  {
    keywords: ['real madrid'],
    kit: {
      primary: '#FFFFFF',
      secondary: '#1E3A8A',
      collar: '#FACC15',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'solid',
    },
  },
  {
    keywords: ['atletico', 'atlético'],
    kit: {
      primary: '#DC2626',
      secondary: '#FFFFFF',
      collar: '#1E3A8A',
      gkPrimary: '#18181B',
      gkSecondary: '#FFFFFF',
      pattern: 'vertical_stripes',
    },
  },
];

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function findClubPresetKit(teamName?: string | null): TeamKit | null {
  if (!teamName) return null;
  const normalized = normalizeName(teamName);
  for (const preset of CLUB_PRESETS) {
    if (preset.keywords.some((kw) => normalized.includes(normalizeName(kw)))) {
      return { ...preset.kit };
    }
  }
  return null;
}

const KIT_STORAGE_PREFIX = 'seneca_team_kit_v1_';

export function loadSavedTeamKit(teamKey: string): TeamKit | null {
  try {
    const raw = localStorage.getItem(`${KIT_STORAGE_PREFIX}${teamKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TeamKit>;
    if (parsed.primary && parsed.secondary && parsed.pattern) {
      return {
        primary: parsed.primary,
        secondary: parsed.secondary,
        collar: parsed.collar || parsed.secondary,
        gkPrimary: parsed.gkPrimary || '#18181B',
        gkSecondary: parsed.gkSecondary || '#FFFFFF',
        pattern: parsed.pattern,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveTeamKit(teamKey: string, kit: TeamKit): void {
  try {
    localStorage.setItem(`${KIT_STORAGE_PREFIX}${teamKey}`, JSON.stringify(kit));
  } catch {
    // ignore storage errors
  }
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

/**
 * Extracts dominant representative colors from a team's crest image URL
 * when CORS allows reading pixels from an offscreen canvas.
 */
export function extractKitFromCrestUrl(imageUrl: string): Promise<TeamKit | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        // Quantize pixels into color buckets (32-step)
        const buckets = new Map<string, { count: number; r: number; g: number; b: number; sat: number }>();

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;

          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const lum = (max + min) / 2;
          const sat = max === 0 ? 0 : (max - min) / max;

          // Ignore near-pure white background and extreme dark outlines for primary discovery
          if (lum > 238 || lum < 22) continue;
          if (sat < 0.22) continue;

          const qr = Math.round(r / 32) * 32;
          const qg = Math.round(g / 32) * 32;
          const qb = Math.round(b / 32) * 32;
          const key = `${qr},${qg},${qb}`;

          const existing = buckets.get(key);
          if (existing) {
            existing.count += 1;
            existing.r += r;
            existing.g += g;
            existing.b += b;
          } else {
            buckets.set(key, { count: 1, r, g, b, sat });
          }
        }

        const sorted = Array.from(buckets.values())
          .map((bucket) => ({
            count: bucket.count,
            rgb: [
              bucket.r / bucket.count,
              bucket.g / bucket.count,
              bucket.b / bucket.count,
            ] as [number, number, number],
            score: bucket.count * (0.6 + bucket.sat),
          }))
          .sort((a, b) => b.score - a.score);

        if (sorted.length === 0) {
          resolve(null);
          return;
        }

        const primaryRgb = sorted[0].rgb;
        const primaryHex = rgbToHex(primaryRgb[0], primaryRgb[1], primaryRgb[2]);

        // Look for a distinct second vibrant color, otherwise pair cleanly with white
        const secondCandidate = sorted.find(
          (entry) => entry.count > sorted[0].count * 0.22 && colorDistance(entry.rgb, primaryRgb) > 85
        );

        const secondaryHex = secondCandidate
          ? rgbToHex(secondCandidate.rgb[0], secondCandidate.rgb[1], secondCandidate.rgb[2])
          : '#FFFFFF';

        // If extracted primary is very close to Séneca's red, make shirt white with that color stripe to maximize contrast on pitch
        const senecaRed: [number, number, number] = [220, 38, 38];
        const clashesWithSeneca = colorDistance(primaryRgb, senecaRed) < 80;

        resolve({
          primary: clashesWithSeneca ? '#FFFFFF' : primaryHex,
          secondary: clashesWithSeneca ? primaryHex : secondaryHex,
          collar: primaryHex,
          gkPrimary: '#18181B',
          gkSecondary: '#FFFFFF',
          pattern: secondCandidate ? 'vertical_stripes' : 'chest_band',
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

/**
 * Generates Fútbol 7 (1 GK + 6 outfield) positions aligned to the TacticalPad field
 * where touchlines span x: 10.5%..89.5% and y: 5.7%..94.3%.
 */
export function getF7Positions(side: 'left' | 'right', formation: F7Formation): TokenPosition[] {
  const baseId = side === 'left' ? 1 : 8;

  // Coordinates defined for LEFT team attacking -> RIGHT
  const leftLayouts: Record<F7Formation, Array<{ x: number; y: number }>> = {
    '1-2-3-1': [
      { x: 13.6, y: 50 }, // POR
      { x: 25.5, y: 31 }, // DFI
      { x: 25.5, y: 69 }, // DFD
      { x: 37.5, y: 50 }, // MC
      { x: 39.5, y: 18 }, // MI
      { x: 39.5, y: 82 }, // MD
      { x: 46.5, y: 50 }, // DC
    ],
    '1-3-2-1': [
      { x: 13.6, y: 50 }, // POR
      { x: 25.5, y: 22 }, // DFI
      { x: 24.5, y: 50 }, // DFC
      { x: 25.5, y: 78 }, // DFD
      { x: 37.5, y: 35 }, // MC1
      { x: 37.5, y: 65 }, // MC2
      { x: 46.5, y: 50 }, // DC
    ],
    '1-3-1-2': [
      { x: 13.6, y: 50 }, // POR
      { x: 25.0, y: 22 }, // DFI
      { x: 24.0, y: 50 }, // DFC
      { x: 25.0, y: 78 }, // DFD
      { x: 36.0, y: 50 }, // MC
      { x: 45.5, y: 35 }, // DC1
      { x: 45.5, y: 65 }, // DC2
    ],
    '1-2-2-2': [
      { x: 13.6, y: 50 }, // POR
      { x: 25.5, y: 33 }, // DFI
      { x: 25.5, y: 67 }, // DFD
      { x: 36.5, y: 26 }, // MI
      { x: 36.5, y: 74 }, // MD
      { x: 46.0, y: 37 }, // DC1
      { x: 46.0, y: 63 }, // DC2
    ],
    sideline: [
      { x: 13.6, y: 50 },
      { x: 15.5, y: 16 },
      { x: 15.5, y: 29 },
      { x: 15.5, y: 42 },
      { x: 15.5, y: 58 },
      { x: 15.5, y: 71 },
      { x: 15.5, y: 84 },
    ],
  };

  const coords = leftLayouts[formation];
  return coords.map((pos, idx) => ({
    id: baseId + idx,
    x: side === 'left' ? pos.x : Number((100 - pos.x).toFixed(2)),
    y: side === 'left' ? pos.y : Number((100 - pos.y).toFixed(2)),
  }));
}

export const F7_FORMATIONS: { id: F7Formation; label: string }[] = [
  { id: '1-2-3-1', label: '1-2-3-1' },
  { id: '1-3-2-1', label: '1-3-2-1' },
  { id: '1-3-1-2', label: '1-3-1-2' },
  { id: '1-2-2-2', label: '1-2-2-2' },
];
