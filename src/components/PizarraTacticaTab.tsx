import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Save,
  RotateCcw,
  Loader2,
  Shirt,
  Shield,
  ArrowLeftRight,
  Pencil,
  MousePointer2,
  MoveUpRight,
  Undo2,
  Trash2,
  X,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import { type Match } from './MatchCard';
import {
  SENECA_TEAM_KEY,
  SENECA_DEFAULT_KIT,
  FALLBACK_RIVAL_KIT,
  JERSEY_PATTERNS,
  COLOR_SWATCHES,
  F7_FORMATIONS,
  findClubPresetKit,
  loadSavedTeamKit,
  saveTeamKit,
  extractKitFromCrestUrl,
  getF7Positions,
  type TeamKit,
  type TokenDisplayMode,
  type F7Formation,
  type TokenPosition,
  type JerseyPattern,
} from '../lib/tacticalKits';
import {
  TacticalPadPitchSVG,
  TacticalPlayerTokenVisual,
  TacticalBallSVG,
  TacticalSideBadgePanel,
} from './TacticalPadElements';

interface PizarraTacticaTabProps {
  matchId: string;
  match?: Match;
}

type DragTarget =
  | { type: 'left'; id: number }
  | { type: 'right'; id: number }
  | { type: 'ball' };

type PointerTool = 'move' | 'arrow' | 'pass';

interface TacticalDrawing {
  id: string;
  kind: 'arrow' | 'pass';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

const DEFAULT_LEFT_F7: TokenPosition[] = getF7Positions('left', '1-2-3-1');
const DEFAULT_RIGHT_F7: TokenPosition[] = getF7Positions('right', '1-2-3-1');
const DEFAULT_BALL = { x: 50, y: 50 };

const DRAW_COLORS = [
  { hex: '#FFFFFF', label: 'Blanco' },
  { hex: '#FACC15', label: 'Amarillo' },
  { hex: '#EF4444', label: 'Rojo' },
  { hex: '#38BDF8', label: 'Azul' },
];

export function PizarraTacticaTab({ matchId, match }: PizarraTacticaTabProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasRecord, setHasRecord] = useState(false);

  const [leftTokens, setLeftTokens] = useState<TokenPosition[]>(DEFAULT_LEFT_F7);
  const [rightTokens, setRightTokens] = useState<TokenPosition[]>(DEFAULT_RIGHT_F7);
  const [ballPos, setBallPos] = useState<{ x: number; y: number }>(DEFAULT_BALL);

  const [displayMode, setDisplayMode] = useState<TokenDisplayMode>('jersey_crest');
  const [sidesSwapped, setSidesSwapped] = useState(false);

  // Team kits state
  const [senecaKit, setSenecaKit] = useState<TeamKit>(
    () => loadSavedTeamKit(SENECA_TEAM_KEY) || SENECA_DEFAULT_KIT
  );
  const [rivalKit, setRivalKit] = useState<TeamKit>(FALLBACK_RIVAL_KIT);

  // UI panels
  const [editingSide, setEditingSide] = useState<'left' | 'right' | null>(null);
  const [showToolsBar, setShowToolsBar] = useState(false);
  const [activeTool, setActiveTool] = useState<PointerTool>('move');
  const [drawColor, setDrawColor] = useState('#FACC15');
  const [drawings, setDrawings] = useState<TacticalDrawing[]>([]);
  const [draftDrawing, setDraftDrawing] = useState<TacticalDrawing | null>(null);

  const [dragging, setDragging] = useState<DragTarget | null>(null);
  const pitchRef = useRef<HTMLDivElement>(null);

  const isLocal = match ? match.condicion !== 'Visitante' : true;
  const rivalKey = match?.rival?.id || match?.rival_id || 'rival_default';
  const rivalName = match?.rival?.nombre || 'Equipo Rival';
  const rivalCrest = match?.rival?.escudo_url || null;

  const senecaOnLeft = isLocal ? !sidesSwapped : sidesSwapped;

  const leftTeam = useMemo(
    () =>
      senecaOnLeft
        ? {
            key: SENECA_TEAM_KEY,
            name: 'SÉNECA C.F.',
            crestUrl: '/logo.png',
            kit: senecaKit,
            isSeneca: true,
          }
        : {
            key: rivalKey,
            name: rivalName,
            crestUrl: rivalCrest,
            kit: rivalKit,
            isSeneca: false,
          },
    [senecaOnLeft, senecaKit, rivalKey, rivalName, rivalCrest, rivalKit]
  );

  const rightTeam = useMemo(
    () =>
      senecaOnLeft
        ? {
            key: rivalKey,
            name: rivalName,
            crestUrl: rivalCrest,
            kit: rivalKit,
            isSeneca: false,
          }
        : {
            key: SENECA_TEAM_KEY,
            name: 'SÉNECA C.F.',
            crestUrl: '/logo.png',
            kit: senecaKit,
            isSeneca: true,
          },
    [senecaOnLeft, senecaKit, rivalKey, rivalName, rivalCrest, rivalKit]
  );

  // Resolve Rival Club Representative Colors (saved -> preset -> crest extraction -> fallback)
  useEffect(() => {
    let cancelled = false;

    const resolveRivalKit = async () => {
      const saved = loadSavedTeamKit(rivalKey);
      if (saved) {
        if (!cancelled) setRivalKit(saved);
        return;
      }

      const preset = findClubPresetKit(rivalName);
      if (preset) {
        if (!cancelled) setRivalKit(preset);
        return;
      }

      if (rivalCrest) {
        const extracted = await extractKitFromCrestUrl(rivalCrest);
        if (extracted && !cancelled) {
          setRivalKit(extracted);
          return;
        }
      }

      if (!cancelled) {
        setRivalKit(FALLBACK_RIVAL_KIT);
      }
    };

    resolveRivalKit();
    return () => {
      cancelled = true;
    };
  }, [rivalKey, rivalName, rivalCrest]);

  // Load saved board state (Supabase + localStorage extras)
  useEffect(() => {
    fetchData();
  }, [matchId]);

  const extrasStorageKey = `pizarra_tactica_extras_v1_${matchId}`;

  const loadLocalExtras = () => {
    try {
      const raw = localStorage.getItem(extrasStorageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.ballPos && typeof parsed.ballPos.x === 'number') {
        setBallPos(parsed.ballPos);
      }
      if (parsed.displayMode) {
        setDisplayMode(parsed.displayMode);
      }
      if (typeof parsed.sidesSwapped === 'boolean') {
        setSidesSwapped(parsed.sidesSwapped);
      }
      if (Array.isArray(parsed.drawings)) {
        setDrawings(parsed.drawings);
      }
    } catch {
      // ignore storage errors
    }
  };

  const persistLocalExtras = (overrides?: {
    ballPos?: { x: number; y: number };
    displayMode?: TokenDisplayMode;
    sidesSwapped?: boolean;
    drawings?: TacticalDrawing[];
  }) => {
    try {
      const data = {
        ballPos: overrides?.ballPos ?? ballPos,
        displayMode: overrides?.displayMode ?? displayMode,
        sidesSwapped: overrides?.sidesSwapped ?? sidesSwapped,
        drawings: overrides?.drawings ?? drawings,
      };
      localStorage.setItem(extrasStorageKey, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      loadLocalExtras();

      const { data, error } = await supabase
        .from('pizarra_tactica')
        .select('*')
        .eq('partido_id', matchId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setHasRecord(true);
        if (Array.isArray(data.fichas_rojas) && data.fichas_rojas.length > 0) {
          setLeftTokens(data.fichas_rojas);
        } else {
          setLeftTokens(DEFAULT_LEFT_F7);
        }
        if (Array.isArray(data.fichas_negras) && data.fichas_negras.length > 0) {
          setRightTokens(data.fichas_negras);
        } else {
          setRightTokens(DEFAULT_RIGHT_F7);
        }
      } else {
        setHasRecord(false);
        setLeftTokens(DEFAULT_LEFT_F7);
        setRightTokens(DEFAULT_RIGHT_F7);
      }
    } catch (error) {
      console.error('Error fetching pizarra:', error);
      toast.error('Error al cargar la pizarra táctica');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = {
        partido_id: matchId,
        fichas_rojas: leftTokens,
        fichas_negras: rightTokens,
      };

      if (hasRecord) {
        const { error } = await supabase
          .from('pizarra_tactica')
          .update(payload)
          .eq('partido_id', matchId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('pizarra_tactica')
          .insert([payload]);
        if (error) throw error;
        setHasRecord(true);
      }

      persistLocalExtras();
      toast.success('Pizarra guardada correctamente');
    } catch (error) {
      console.error('Error saving pizarra:', error);
      toast.error('Error al guardar. ¿Has creado la tabla SQL?');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm('¿Quieres restablecer todas las fichas a su formación inicial de Fútbol 7?')) {
      setLeftTokens(DEFAULT_LEFT_F7);
      setRightTokens(DEFAULT_RIGHT_F7);
      setBallPos(DEFAULT_BALL);
      setDrawings([]);
      persistLocalExtras({ ballPos: DEFAULT_BALL, drawings: [] });
    }
  };

  const handleApplyFormation = (side: 'left' | 'right', formation: F7Formation) => {
    const positions = getF7Positions(side, formation);
    if (side === 'left') {
      setLeftTokens(positions);
    } else {
      setRightTokens(positions);
    }
  };

  const handleUpdateKit = (side: 'left' | 'right', partial: Partial<TeamKit>) => {
    const team = side === 'left' ? leftTeam : rightTeam;
    const updated: TeamKit = { ...team.kit, ...partial };
    if (team.isSeneca) {
      setSenecaKit(updated);
      saveTeamKit(SENECA_TEAM_KEY, updated);
    } else {
      setRivalKit(updated);
      saveTeamKit(rivalKey, updated);
    }
  };

  const handleResetTeamKit = async (side: 'left' | 'right') => {
    const team = side === 'left' ? leftTeam : rightTeam;
    if (team.isSeneca) {
      setSenecaKit(SENECA_DEFAULT_KIT);
      saveTeamKit(SENECA_TEAM_KEY, SENECA_DEFAULT_KIT);
      return;
    }

    const preset = findClubPresetKit(rivalName);
    if (preset) {
      setRivalKit(preset);
      saveTeamKit(rivalKey, preset);
      return;
    }

    if (rivalCrest) {
      const extracted = await extractKitFromCrestUrl(rivalCrest);
      const nextKit = extracted || FALLBACK_RIVAL_KIT;
      setRivalKit(nextKit);
      saveTeamKit(rivalKey, nextKit);
      return;
    }

    setRivalKit(FALLBACK_RIVAL_KIT);
    saveTeamKit(rivalKey, FALLBACK_RIVAL_KIT);
  };

  const handleSwapSides = () => {
    const nextSwapped = !sidesSwapped;
    setSidesSwapped(nextSwapped);
    persistLocalExtras({ sidesSwapped: nextSwapped });
  };

  const handleDisplayModeChange = (mode: TokenDisplayMode) => {
    setDisplayMode(mode);
    persistLocalExtras({ displayMode: mode });
  };

  // --- Coordinate Helper ---
  const getRelativePercent = (clientX: number, clientY: number) => {
    if (!pitchRef.current) return { x: 50, y: 50 };
    const rect = pitchRef.current.getBoundingClientRect();
    const x = Math.max(2, Math.min(98, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(3, Math.min(97, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  // --- Drag & Drop / Tactical Drawing ---
  const handleTokenPointerDown = (e: React.PointerEvent, target: DragTarget) => {
    if (activeTool !== 'move') return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(target);
  };

  const handlePitchPointerDown = (e: React.PointerEvent) => {
    if (activeTool === 'move') return;
    e.preventDefault();
    const { x, y } = getRelativePercent(e.clientX, e.clientY);
    setDraftDrawing({
      id: `draw_${Date.now()}`,
      kind: activeTool,
      x1: x,
      y1: y,
      x2: x,
      y2: y,
      color: drawColor,
    });
  };

  const handlePitchPointerMove = (e: React.PointerEvent) => {
    if (dragging) {
      const { x, y } = getRelativePercent(e.clientX, e.clientY);
      if (dragging.type === 'left') {
        setLeftTokens((prev) =>
          prev.map((t) => (t.id === dragging.id ? { ...t, x, y } : t))
        );
      } else if (dragging.type === 'right') {
        setRightTokens((prev) =>
          prev.map((t) => (t.id === dragging.id ? { ...t, x, y } : t))
        );
      } else {
        setBallPos({ x, y });
      }
      return;
    }

    if (draftDrawing) {
      const { x, y } = getRelativePercent(e.clientX, e.clientY);
      setDraftDrawing((prev) => (prev ? { ...prev, x2: x, y2: y } : null));
    }
  };

  const handlePitchPointerUp = (e: React.PointerEvent) => {
    if (dragging) {
      try {
        if ((e.target as HTMLElement).hasPointerCapture?.(e.pointerId)) {
          (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore release error
      }
      if (dragging.type === 'ball') {
        persistLocalExtras();
      }
      setDragging(null);
      return;
    }

    if (draftDrawing) {
      const dist = Math.hypot(
        draftDrawing.x2 - draftDrawing.x1,
        draftDrawing.y2 - draftDrawing.y1
      );
      if (dist > 1.8) {
        const nextDrawings = [...drawings, draftDrawing];
        setDrawings(nextDrawings);
        persistLocalExtras({ drawings: nextDrawings });
      }
      setDraftDrawing(null);
    }
  };

  const handleUndoDrawing = () => {
    const next = drawings.slice(0, -1);
    setDrawings(next);
    persistLocalExtras({ drawings: next });
  };

  const handleClearDrawings = () => {
    setDrawings([]);
    persistLocalExtras({ drawings: [] });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="animate-spin text-red-500" size={32} />
      </div>
    );
  }

  const editingTeam = editingSide === 'left' ? leftTeam : editingSide === 'right' ? rightTeam : null;

  return (
    <div className="max-w-6xl mx-auto space-y-5 animate-in fade-in duration-500 pb-10">
      {/* Header & Controls */}
      <div className="bg-white dark:bg-neutral-900 p-5 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h2 className="text-2xl font-black text-neutral-900 dark:text-white flex items-center gap-2.5">
              Pizarra Táctica (Fútbol 7)
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
              Arrastra las fichas y el balón libremente. Pulsa sobre cualquier escudo lateral para ajustar la equipación o el sistema F7.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <button
              type="button"
              onClick={handleSwapSides}
              className="flex items-center justify-center gap-2 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95"
              title="Intercambiar lados de los equipos"
            >
              <ArrowLeftRight size={16} />
              <span className="hidden sm:inline">Cambiar lados</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 px-4 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95"
            >
              <RotateCcw size={16} />
              <span>Restablecer</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95 shadow-md shadow-red-500/20 disabled:opacity-70"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              <span>{saving ? 'Guardando...' : 'Guardar'}</span>
            </button>
          </div>
        </div>

        {/* Display Mode & Team Quick Legend Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
          {/* Fichas Style Selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Fichas:
            </span>
            <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
              <button
                type="button"
                onClick={() => handleDisplayModeChange('jersey_crest')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  displayMode === 'jersey_crest'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                <Sparkles size={13} />
                <span>Camiseta + Escudo</span>
              </button>
              <button
                type="button"
                onClick={() => handleDisplayModeChange('jersey')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  displayMode === 'jersey'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                <Shirt size={13} />
                <span>Camisetas</span>
              </button>
              <button
                type="button"
                onClick={() => handleDisplayModeChange('crest')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  displayMode === 'crest'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                <Shield size={13} />
                <span>Escudos</span>
              </button>
            </div>
          </div>

          {/* Active Match Teams Quick Kit Triggers */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setEditingSide(editingSide === 'left' ? null : 'left')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                editingSide === 'left'
                  ? 'border-red-500 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300'
                  : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/70 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${leftTeam.kit.primary} 50%, ${leftTeam.kit.secondary} 50%)`,
                }}
              />
              <span className="truncate max-w-[120px]">{leftTeam.name}</span>
            </button>
            <span className="text-[11px] font-black text-neutral-400">VS</span>
            <button
              type="button"
              onClick={() => setEditingSide(editingSide === 'right' ? null : 'right')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                editingSide === 'right'
                  ? 'border-red-500 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300'
                  : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/70 text-neutral-700 dark:text-neutral-200 hover:border-neutral-400'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${rightTeam.kit.primary} 50%, ${rightTeam.kit.secondary} 50%)`,
                }}
              />
              <span className="truncate max-w-[120px]">{rightTeam.name}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Team Kit & F7 Formation Quick Drawer (opens when clicking a side badge or team pill) */}
      {editingSide && editingTeam && (
        <div className="bg-white dark:bg-neutral-900 p-5 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 p-1.5 flex items-center justify-center border border-neutral-200 dark:border-neutral-700">
                {editingTeam.crestUrl ? (
                  <img
                    src={editingTeam.crestUrl}
                    alt={editingTeam.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Shield size={18} className="text-neutral-400" />
                )}
              </div>
              <div>
                <h3 className="font-black text-neutral-900 dark:text-white text-sm sm:text-base">
                  {editingTeam.name}{' '}
                  <span className="text-xs font-semibold text-neutral-400">
                    ({editingSide === 'left' ? 'Campo Izquierdo »' : '« Campo Derecho'})
                  </span>
                </h3>
                <p className="text-xs text-neutral-500">
                  Personaliza la camiseta representativa del club y coloca una formación F7 rápida.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleResetTeamKit(editingSide)}
                className="text-xs font-bold text-neutral-500 hover:text-neutral-900 dark:hover:text-white px-2.5 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 transition-colors"
              >
                Auto color
              </button>
              <button
                type="button"
                onClick={() => setEditingSide(null)}
                className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Live Jersey Preview */}
            <div className="md:col-span-2 flex flex-row md:flex-col items-center justify-center gap-3 bg-[#74A642] rounded-2xl p-3 border border-emerald-700/30 shadow-inner">
              <div className="w-14 h-14">
                <TacticalPlayerTokenVisual
                  kit={editingTeam.kit}
                  crestUrl={editingTeam.crestUrl}
                  teamInitials={editingTeam.name.slice(0, 2).toUpperCase()}
                  displayMode={displayMode}
                />
              </div>
              <div className="w-12 h-12">
                <TacticalPlayerTokenVisual
                  kit={editingTeam.kit}
                  isGoalkeeper
                  crestUrl={editingTeam.crestUrl}
                  teamInitials={editingTeam.name.slice(0, 2).toUpperCase()}
                  displayMode={displayMode}
                />
              </div>
            </div>

            {/* Pattern & Colors */}
            <div className="md:col-span-6 space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                  Diseño de camiseta
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {JERSEY_PATTERNS.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() =>
                        handleUpdateKit(editingSide, { pattern: pat.id as JerseyPattern })
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
                        editingTeam.kit.pattern === pat.id
                          ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 border-transparent shadow-sm'
                          : 'bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Primary Color */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Color principal
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COLOR_SWATCHES.slice(0, 10).map((hex) => (
                      <button
                        key={`p-${hex}`}
                        type="button"
                        onClick={() => handleUpdateKit(editingSide, { primary: hex })}
                        className={`w-5 h-5 rounded-full border transition-transform ${
                          editingTeam.kit.primary.toLowerCase() === hex.toLowerCase()
                            ? 'ring-2 ring-red-500 scale-110 border-white'
                            : 'border-black/20 hover:scale-110'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={editingTeam.kit.primary}
                      onChange={(e) => handleUpdateKit(editingSide, { primary: e.target.value })}
                      className="w-6 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                      title="Color personalizado"
                    />
                  </div>
                </div>

                {/* Secondary Color */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Color secundario
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COLOR_SWATCHES.slice(0, 10).map((hex) => (
                      <button
                        key={`s-${hex}`}
                        type="button"
                        onClick={() =>
                          handleUpdateKit(editingSide, { secondary: hex, collar: hex })
                        }
                        className={`w-5 h-5 rounded-full border transition-transform ${
                          editingTeam.kit.secondary.toLowerCase() === hex.toLowerCase()
                            ? 'ring-2 ring-red-500 scale-110 border-white'
                            : 'border-black/20 hover:scale-110'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={editingTeam.kit.secondary}
                      onChange={(e) =>
                        handleUpdateKit(editingSide, {
                          secondary: e.target.value,
                          collar: e.target.value,
                        })
                      }
                      className="w-6 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                      title="Color personalizado"
                    />
                  </div>
                </div>

                {/* GK Color */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Color portero
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['#18181B', '#FACC15', '#16A34A', '#0EA5E9', '#EA580C', '#FFFFFF', '#7C3AED'].map(
                      (hex) => (
                        <button
                          key={`gk-${hex}`}
                          type="button"
                          onClick={() =>
                            handleUpdateKit(editingSide, {
                              gkPrimary: hex,
                              gkSecondary: hex === '#18181B' ? '#FFFFFF' : '#18181B',
                            })
                          }
                          className={`w-5 h-5 rounded-full border transition-transform ${
                            editingTeam.kit.gkPrimary.toLowerCase() === hex.toLowerCase()
                              ? 'ring-2 ring-red-500 scale-110 border-white'
                              : 'border-black/20 hover:scale-110'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      )
                    )}
                    <input
                      type="color"
                      value={editingTeam.kit.gkPrimary}
                      onChange={(e) => handleUpdateKit(editingSide, { gkPrimary: e.target.value })}
                      className="w-6 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                      title="Color portero personalizado"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick F7 Formations */}
            <div className="md:col-span-4 space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Colocar sistema Fútbol 7
              </label>
              <div className="grid grid-cols-2 gap-2">
                {F7_FORMATIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleApplyFormation(editingSide, f.id)}
                    className="px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-100 text-xs font-black transition-all active:scale-95 border border-neutral-200 dark:border-neutral-700"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleApplyFormation(editingSide, 'sideline')}
                className="w-full px-3 py-1.5 rounded-xl bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-800/50 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 text-[11px] font-bold transition-colors border border-dashed border-neutral-300 dark:border-neutral-700"
              >
                Alinear en banda (banquillo)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drawing Tools Floating Bar (when TacticalPad blue Herramientas button is toggled) */}
      {showToolsBar && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-neutral-900 text-white px-4 py-3 rounded-2xl border border-neutral-700 shadow-lg animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider mr-1">
              Herramientas:
            </span>
            <button
              type="button"
              onClick={() => setActiveTool('move')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTool === 'move'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
              }`}
            >
              <MousePointer2 size={14} />
              <span>Mover fichas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('arrow')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTool === 'arrow'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
              }`}
            >
              <MoveUpRight size={14} />
              <span>Desmarque</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('pass')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTool === 'pass'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
              }`}
            >
              <Pencil size={14} />
              <span>Pase (discontinua)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 pr-2 border-r border-neutral-700">
              {DRAW_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setDrawColor(c.hex)}
                  title={c.label}
                  className={`w-5 h-5 rounded-full border transition-transform ${
                    drawColor === c.hex
                      ? 'ring-2 ring-blue-400 scale-110 border-white'
                      : 'border-white/30 hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleUndoDrawing}
              disabled={drawings.length === 0}
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 disabled:opacity-40 transition-colors"
              title="Deshacer último trazo"
            >
              <Undo2 size={15} />
            </button>
            <button
              type="button"
              onClick={handleClearDrawings}
              disabled={drawings.length === 0}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-300 text-xs font-bold disabled:opacity-40 transition-colors"
            >
              <Trash2 size={13} />
              <span>Limpiar</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================
          TACTICALPAD-STYLE PITCH BOARD (Exact Format, Stripes, Crests & F7 Jerseys)
         ================================================================ */}
      <div
        ref={pitchRef}
        onPointerDown={handlePitchPointerDown}
        onPointerMove={handlePitchPointerMove}
        onPointerUp={handlePitchPointerUp}
        onPointerLeave={handlePitchPointerUp}
        className={`relative w-full aspect-[5/3] rounded-2xl overflow-hidden shadow-2xl border-2 border-[#4d7827] select-none touch-none ${
          activeTool === 'move' ? 'cursor-default' : 'cursor-crosshair'
        }`}
      >
        {/* TacticalPad Mowed Grass + Crisp White Pitch Lines + Netted Goals */}
        <TacticalPadPitchSVG />

        {/* Tactical Arrows / Passes SVG Overlay */}
        <svg
          viewBox="0 0 1000 600"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        >
          <defs>
            {DRAW_COLORS.map((c) => (
              <marker
                key={c.hex}
                id={`tactical-arrowhead-${c.hex.replace('#', '')}`}
                markerWidth="5.5"
                markerHeight="5.5"
                refX="4.5"
                refY="2.75"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <path d="M 0 0.5 L 5 2.75 L 0 5 Z" fill={c.hex} />
              </marker>
            ))}
          </defs>
          {[...drawings, ...(draftDrawing ? [draftDrawing] : [])].map((d) => (
            <line
              key={d.id}
              x1={d.x1 * 10}
              y1={d.y1 * 6}
              x2={d.x2 * 10}
              y2={d.y2 * 6}
              stroke={d.color}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={d.kind === 'pass' ? '12 9' : undefined}
              markerEnd={`url(#tactical-arrowhead-${d.color.replace('#', '')})`}
              opacity={draftDrawing?.id === d.id ? 0.75 : 0.95}
            />
          ))}
        </svg>

        {/* Left Team TacticalPad Crest Panel (in left grass margin) */}
        <div className="absolute left-[1.5%] top-[11%] w-[6.2%] min-w-[40px] max-w-[64px] z-20">
          <TacticalSideBadgePanel
            side="left"
            teamName={leftTeam.name}
            crestUrl={leftTeam.crestUrl}
            kit={leftTeam.kit}
            isActive={editingSide === 'left'}
            onClick={() => setEditingSide(editingSide === 'left' ? null : 'left')}
          />
        </div>

        {/* Right Team TacticalPad Crest Panel (in right grass margin) */}
        <div className="absolute right-[1.5%] top-[11%] w-[6.2%] min-w-[40px] max-w-[64px] z-20">
          <TacticalSideBadgePanel
            side="right"
            teamName={rightTeam.name}
            crestUrl={rightTeam.crestUrl}
            kit={rightTeam.kit}
            isActive={editingSide === 'right'}
            onClick={() => setEditingSide(editingSide === 'right' ? null : 'right')}
          />
        </div>

        {/* TacticalPad Bottom-Left Dark Button (Equipaciones / Vista) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setEditingSide(editingSide ? null : 'left');
          }}
          title="Editar equipaciones y formaciones F7"
          className={`absolute left-[1.5%] bottom-[7%] w-[6.2%] min-w-[40px] max-w-[64px] h-[13.5%] min-h-[42px] max-h-[72px] z-20 flex flex-col items-center justify-center gap-1 rounded-xl border transition-all shadow-[0_6px_14px_rgba(0,0,0,0.38)] backdrop-blur-xs cursor-pointer ${
            editingSide
              ? 'bg-[#25282c] border-amber-400 text-amber-300'
              : 'bg-[#4f555c]/90 hover:bg-[#3e4349] border-white/25 text-white'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
          <span className="text-[7.5px] sm:text-[9.5px] font-bold leading-none tracking-tight">
            Equipos
          </span>
        </button>

        {/* TacticalPad Bottom-Right Blue Button (Herramientas) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowToolsBar((prev) => {
              const next = !prev;
              if (!next) setActiveTool('move');
              return next;
            });
          }}
          title="Herramientas de dibujo táctico"
          className={`absolute right-[1.5%] bottom-[7%] w-[6.2%] min-w-[40px] max-w-[64px] h-[13.5%] min-h-[42px] max-h-[72px] z-20 flex flex-col items-center justify-center gap-1 rounded-xl border transition-all shadow-[0_6px_14px_rgba(0,0,0,0.38)] backdrop-blur-xs cursor-pointer ${
            showToolsBar
              ? 'bg-[#1d4ed8] border-sky-300 text-white ring-2 ring-sky-300/60'
              : 'bg-[#2b4d82]/95 hover:bg-[#234170] border-white/25 text-white'
          }`}
        >
          <Pencil className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
          <span className="text-[7.5px] sm:text-[9px] font-bold leading-none tracking-tight">
            Herram.
          </span>
        </button>

        {/* Left Team F7 Player Tokens (1 GK + 6 Outfield) */}
        {leftTokens.map((token, idx) => {
          const isDraggingThis = dragging?.type === 'left' && dragging.id === token.id;
          return (
            <div
              key={`left-${token.id}`}
              onPointerDown={(e) =>
                handleTokenPointerDown(e, { type: 'left', id: token.id })
              }
              style={{
                left: `${token.x}%`,
                top: `${token.y}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-[5.8%] min-w-[28px] max-w-[54px] aspect-square flex items-center justify-center transition-transform duration-75 touch-none ${
                activeTool === 'move'
                  ? 'cursor-grab active:cursor-grabbing hover:scale-110'
                  : 'pointer-events-none'
              } ${isDraggingThis ? 'z-40 scale-[1.15]' : 'z-30'}`}
            >
              <TacticalPlayerTokenVisual
                kit={leftTeam.kit}
                isGoalkeeper={idx === 0}
                crestUrl={leftTeam.crestUrl}
                teamInitials={leftTeam.name.slice(0, 2).toUpperCase()}
                displayMode={displayMode}
                playerNumber={idx + 1}
              />
            </div>
          );
        })}

        {/* Right Team F7 Player Tokens (1 GK + 6 Outfield) */}
        {rightTokens.map((token, idx) => {
          const isDraggingThis = dragging?.type === 'right' && dragging.id === token.id;
          return (
            <div
              key={`right-${token.id}`}
              onPointerDown={(e) =>
                handleTokenPointerDown(e, { type: 'right', id: token.id })
              }
              style={{
                left: `${token.x}%`,
                top: `${token.y}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-[5.8%] min-w-[28px] max-w-[54px] aspect-square flex items-center justify-center transition-transform duration-75 touch-none ${
                activeTool === 'move'
                  ? 'cursor-grab active:cursor-grabbing hover:scale-110'
                  : 'pointer-events-none'
              } ${isDraggingThis ? 'z-40 scale-[1.15]' : 'z-30'}`}
            >
              <TacticalPlayerTokenVisual
                kit={rightTeam.kit}
                isGoalkeeper={idx === 0}
                crestUrl={rightTeam.crestUrl}
                teamInitials={rightTeam.name.slice(0, 2).toUpperCase()}
                displayMode={displayMode}
                playerNumber={idx + 1}
              />
            </div>
          );
        })}

        {/* Draggable Soccer Ball (Balón) */}
        <div
          onPointerDown={(e) => handleTokenPointerDown(e, { type: 'ball' })}
          style={{
            left: `${ballPos.x}%`,
            top: `${ballPos.y}%`,
          }}
          title="Balón (arrastra para mover)"
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-[2.7%] min-w-[16px] max-w-[26px] aspect-square flex items-center justify-center transition-transform duration-75 touch-none ${
            activeTool === 'move'
              ? 'cursor-grab active:cursor-grabbing hover:scale-125'
              : 'pointer-events-none'
          } ${dragging?.type === 'ball' ? 'z-50 scale-125' : 'z-[35]'}`}
        >
          <TacticalBallSVG />
        </div>
      </div>
    </div>
  );
}
