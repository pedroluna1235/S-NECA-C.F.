import { useState, useEffect, useMemo } from 'react';
import {
  Compass,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Loader2,
  Video,
  Image as ImageIcon,
  ExternalLink,
  AlertCircle,
  Sparkles,
  ZoomIn,
  Layers,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { ImageUploader } from '../components/ImageUploader';
import {
  CampoZonasInteractivo,
  MiniCampoZona,
} from '../components/CampoZonas';
import {
  fetchMomentosModeloJuego,
  createMomento,
  createMomentosBatch,
  updateMomento,
  deleteMomento,
  getYoutubeVideoId,
  ZONAS_CAMPO,
  ZONA_STYLES,
  getZonaMeta,
  type MomentoModeloJuego,
  type AccionModeloJuego,
  type ZonaCampo,
} from '../lib/modeloJuegoMomentos';

const MOMENTOS_ESTANDAR = [
  'Organización Ofensiva',
  'Transición Ataque - Defensa',
  'Organización Defensiva',
  'Transición Defensa - Ataque',
  'Balón Parado (ABP)',
];

function getNormalizedZona(zona?: ZonaCampo): ZonaCampo {
  if (
    zona === 'iniciacion' ||
    zona === 'creacion' ||
    zona === 'finalizacion' ||
    zona === 'general'
  ) {
    return zona;
  }
  return 'general';
}

export function ModeloDeJuego() {
  const { role } = useAuth();
  const isReadOnly = role === 'lector';

  const [momentos, setMomentos] = useState<MomentoModeloJuego[]>([]);
  const [selectedMomentoId, setSelectedMomentoId] = useState<string | null>(null);
  const [selectedZonaFilter, setSelectedZonaFilter] = useState<ZonaCampo | 'todas'>('todas');
  const [loading, setLoading] = useState(true);
  const [usingLocalFallback, setUsingLocalFallback] = useState(false);

  // Crear / Editar Momento
  const [newMomentoName, setNewMomentoName] = useState('');
  const [creatingMomento, setCreatingMomento] = useState(false);
  const [editingMomentoId, setEditingMomentoId] = useState<string | null>(null);
  const [editMomentoName, setEditMomentoName] = useState('');

  // Modal Crear / Editar Acción
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [editingAction, setEditingAction] = useState<{
    originalMomentoId: string;
    accion: AccionModeloJuego;
  } | null>(null);
  const [actionForm, setActionForm] = useState({
    momentoId: '',
    zona_campo: 'iniciacion' as ZonaCampo,
    titulo: '',
    descripcion: '',
    imagen_url: null as string | null,
    youtube_url: '',
  });
  const [savingAction, setSavingAction] = useState(false);

  // Lightbox para ampliar imágenes
  const [zoomedImage, setZoomedImage] = useState<{ url: string; title: string } | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const { momentos: loaded, usingLocalFallback: fallback } =
        await fetchMomentosModeloJuego();
      setMomentos(loaded);
      setUsingLocalFallback(fallback);
      if (loaded.length > 0) {
        setSelectedMomentoId((prev) =>
          prev && loaded.some((m) => m.id === prev) ? prev : loaded[0].id
        );
      } else {
        setSelectedMomentoId(null);
      }
    } catch (error) {
      console.error('Error cargando Modelo de Juego:', error);
      toast.error('Error al cargar el Modelo de Juego');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedMomento = useMemo(
    () => momentos.find((m) => m.id === selectedMomentoId) || null,
    [momentos, selectedMomentoId]
  );

  // Conteo de acciones por zona en el momento seleccionado
  const zoneCounts = useMemo<Record<ZonaCampo, number>>(() => {
    const counts: Record<ZonaCampo, number> = {
      iniciacion: 0,
      creacion: 0,
      finalizacion: 0,
      general: 0,
    };
    if (!selectedMomento) return counts;
    for (const acc of selectedMomento.acciones) {
      const z = getNormalizedZona(acc.zona_campo);
      counts[z] += 1;
    }
    return counts;
  }, [selectedMomento]);

  // Grupos de acciones clasificados por zona del campo
  const groupedZones = useMemo(() => {
    if (!selectedMomento) return [];

    const zonesToShow: ZonaCampo[] =
      selectedZonaFilter === 'todas'
        ? ZONAS_CAMPO.map((z) => z.id)
        : [selectedZonaFilter];

    return zonesToShow
      .map((zonaId) => {
        const acciones = selectedMomento.acciones.filter(
          (a) => getNormalizedZona(a.zona_campo) === zonaId
        );
        return {
          zona: getZonaMeta(zonaId),
          acciones,
        };
      })
      .filter((group) =>
        selectedZonaFilter === 'todas' ? group.acciones.length > 0 : true
      );
  }, [selectedMomento, selectedZonaFilter]);

  // --- CRUD de Momentos ---
  const handleSelectMomento = (momentoId: string) => {
    setSelectedMomentoId(momentoId);
    setSelectedZonaFilter('todas');
  };

  const handleCreateMomento = async () => {
    if (isReadOnly) return;
    const nombre = newMomentoName.trim();
    if (!nombre) return;

    try {
      setCreatingMomento(true);
      const { momento, momentos: next, usingLocalFallback: fallback } =
        await createMomento(nombre, momentos);
      setMomentos(next);
      setUsingLocalFallback(fallback);
      setSelectedMomentoId(momento.id);
      setSelectedZonaFilter('todas');
      setNewMomentoName('');
      toast.success('Momento del juego creado');
    } catch (error) {
      console.error('Error creando momento:', error);
      toast.error('No se pudo crear el momento');
    } finally {
      setCreatingMomento(false);
    }
  };

  const handleLoadStandardMoments = async () => {
    if (isReadOnly) return;
    try {
      setCreatingMomento(true);
      const { momentos: next, usingLocalFallback: fallback } =
        await createMomentosBatch(MOMENTOS_ESTANDAR, momentos);
      setMomentos(next);
      setUsingLocalFallback(fallback);
      if (next.length > 0) setSelectedMomentoId(next[0].id);
      setSelectedZonaFilter('todas');
      toast.success('Momentos estándar cargados');
    } catch (error) {
      console.error('Error cargando momentos estándar:', error);
      toast.error('No se pudieron cargar los momentos estándar');
    } finally {
      setCreatingMomento(false);
    }
  };

  const handleRenameMomento = async (momentoId: string) => {
    if (isReadOnly) return;
    const trimmed = editMomentoName.trim();
    if (!trimmed) {
      setEditingMomentoId(null);
      return;
    }

    try {
      const { momentos: next, usingLocalFallback: fallback } = await updateMomento(
        momentoId,
        { nombre: trimmed },
        momentos
      );
      setMomentos(next);
      setUsingLocalFallback(fallback);
      setEditingMomentoId(null);
      toast.success('Momento actualizado');
    } catch (error) {
      console.error('Error renombrando momento:', error);
      toast.error('No se pudo actualizar el momento');
    }
  };

  const handleDeleteMomento = async (momento: MomentoModeloJuego) => {
    if (isReadOnly) return;
    const msg =
      momento.acciones.length > 0
        ? `¿Eliminar "${momento.nombre}" junto con sus ${momento.acciones.length} acciones?`
        : `¿Eliminar el momento "${momento.nombre}"?`;
    if (!window.confirm(msg)) return;

    try {
      const { momentos: next, usingLocalFallback: fallback } = await deleteMomento(
        momento.id,
        momentos
      );
      setMomentos(next);
      setUsingLocalFallback(fallback);
      if (selectedMomentoId === momento.id) {
        setSelectedMomentoId(next.length > 0 ? next[0].id : null);
        setSelectedZonaFilter('todas');
      }
      toast.success('Momento eliminado');
    } catch (error) {
      console.error('Error eliminando momento:', error);
      toast.error('No se pudo eliminar el momento');
    }
  };

  // --- CRUD de Acciones ---
  const openCreateActionModal = (defaultZona?: ZonaCampo) => {
    if (isReadOnly || !selectedMomento) return;
    const initialZona: ZonaCampo =
      defaultZona ||
      (selectedZonaFilter !== 'todas' ? selectedZonaFilter : 'iniciacion');

    setEditingAction(null);
    setActionForm({
      momentoId: selectedMomento.id,
      zona_campo: initialZona,
      titulo: '',
      descripcion: '',
      imagen_url: null,
      youtube_url: '',
    });
    setIsActionModalOpen(true);
  };

  const openEditActionModal = (momentoId: string, accion: AccionModeloJuego) => {
    if (isReadOnly) return;
    setEditingAction({ originalMomentoId: momentoId, accion });
    setActionForm({
      momentoId,
      zona_campo: getNormalizedZona(accion.zona_campo),
      titulo: accion.titulo || '',
      descripcion: accion.descripcion || '',
      imagen_url: accion.imagen_url || null,
      youtube_url: accion.youtube_url || '',
    });
    setIsActionModalOpen(true);
  };

  const handleSaveAction = async () => {
    if (isReadOnly) return;
    const targetMomentoId = actionForm.momentoId;
    if (!targetMomentoId) {
      toast.error('Selecciona un momento del juego');
      return;
    }

    const hasContent =
      actionForm.titulo.trim() ||
      actionForm.descripcion.trim() ||
      actionForm.imagen_url ||
      actionForm.youtube_url.trim();

    if (!hasContent) {
      toast.error('Añade al menos un título, descripción, imagen o vídeo de YouTube');
      return;
    }

    if (actionForm.youtube_url.trim() && !getYoutubeVideoId(actionForm.youtube_url)) {
      toast.error('El enlace de YouTube no parece válido');
      return;
    }

    setSavingAction(true);
    try {
      const newAccion: AccionModeloJuego = {
        id: editingAction ? editingAction.accion.id : crypto.randomUUID(),
        titulo: actionForm.titulo.trim(),
        descripcion: actionForm.descripcion.trim(),
        zona_campo: actionForm.zona_campo,
        imagen_url: actionForm.imagen_url,
        youtube_url: actionForm.youtube_url.trim(),
        created_at: editingAction?.accion.created_at || new Date().toISOString(),
      };

      let updatedMomentos = momentos;
      let fallbackUsed = usingLocalFallback;

      if (editingAction && editingAction.originalMomentoId !== targetMomentoId) {
        const oldMomento = momentos.find((m) => m.id === editingAction.originalMomentoId);
        const newMomento = momentos.find((m) => m.id === targetMomentoId);

        if (oldMomento) {
          const oldAcciones = oldMomento.acciones.filter((a) => a.id !== newAccion.id);
          const resOld = await updateMomento(
            oldMomento.id,
            { acciones: oldAcciones },
            updatedMomentos
          );
          updatedMomentos = resOld.momentos;
          fallbackUsed = resOld.usingLocalFallback;
        }

        if (newMomento) {
          const newAcciones = [...newMomento.acciones, newAccion];
          const resNew = await updateMomento(
            newMomento.id,
            { acciones: newAcciones },
            updatedMomentos
          );
          updatedMomentos = resNew.momentos;
          fallbackUsed = resNew.usingLocalFallback;
        }
      } else {
        const target = momentos.find((m) => m.id === targetMomentoId);
        if (!target) throw new Error('Momento no encontrado');

        const nextAcciones = editingAction
          ? target.acciones.map((a) => (a.id === newAccion.id ? newAccion : a))
          : [...target.acciones, newAccion];

        const res = await updateMomento(
          target.id,
          { acciones: nextAcciones },
          updatedMomentos
        );
        updatedMomentos = res.momentos;
        fallbackUsed = res.usingLocalFallback;
      }

      setMomentos(updatedMomentos);
      setUsingLocalFallback(fallbackUsed);
      setSelectedMomentoId(targetMomentoId);
      setIsActionModalOpen(false);
      setEditingAction(null);
      toast.success(editingAction ? 'Acción actualizada' : 'Acción añadida');
    } catch (error) {
      console.error('Error guardando acción:', error);
      toast.error('No se pudo guardar la acción');
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteAction = async (momento: MomentoModeloJuego, accionId: string) => {
    if (isReadOnly) return;
    if (!window.confirm('¿Seguro que quieres eliminar esta acción?')) return;

    try {
      const nextAcciones = momento.acciones.filter((a) => a.id !== accionId);
      const { momentos: next, usingLocalFallback: fallback } = await updateMomento(
        momento.id,
        { acciones: nextAcciones },
        momentos
      );
      setMomentos(next);
      setUsingLocalFallback(fallback);
      toast.success('Acción eliminada');
    } catch (error) {
      console.error('Error eliminando acción:', error);
      toast.error('No se pudo eliminar la acción');
    }
  };

  const previewYoutubeId = getYoutubeVideoId(actionForm.youtube_url);

  return (
    <div className="space-y-6 pb-12">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white flex items-center gap-3">
            <Compass className="w-8 h-8 text-red-600 dark:text-red-500" />
            Modelo de Juego
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">
            Organiza cada momento del juego por zona del campo con sus acciones, imágenes tácticas y vídeos de YouTube
          </p>
        </div>
      </div>

      {/* Aviso discreto si la tabla aún no existe en Supabase */}
      {usingLocalFallback && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs sm:text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div>
            <span className="font-semibold">Guardado local activo:</span> falta crear la tabla{' '}
            <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 font-mono text-xs">
              modelo_juego_momentos
            </code>{' '}
            en Supabase (
            <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 font-mono text-xs">
              setup_modelo_juego_momentos.sql
            </code>
            ). Tus cambios se guardan localmente y se sincronizarán automáticamente en cuanto exista la tabla.
          </div>
        </div>
      )}

      {/* PASO 1: Crear y seleccionar Momentos del Juego */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl p-5 sm:p-6 shadow-sm border border-neutral-200 dark:border-neutral-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-red-600 dark:text-red-500" />
              1. Momentos del Juego
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
              Crea primero los momentos del juego y selecciona uno para clasificar sus acciones por zona del campo.
            </p>
          </div>
          {!isReadOnly && momentos.length === 0 && !loading && (
            <button
              type="button"
              onClick={handleLoadStandardMoments}
              disabled={creatingMomento}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors shrink-0"
            >
              <Sparkles size={15} className="text-red-500" />
              Cargar momentos estándar
            </button>
          )}
        </div>

        {/* Formulario inline para crear nuevo momento */}
        {!isReadOnly && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCreateMomento();
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <input
              type="text"
              value={newMomentoName}
              onChange={(e) => setNewMomentoName(e.target.value)}
              placeholder="Nuevo momento del juego (ej: Organización ofensiva, Organización defensiva, Transición...)"
              className="flex-1 bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-xl px-4 py-2.5 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              disabled={!newMomentoName.trim() || creatingMomento}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors shrink-0 shadow-sm"
            >
              {creatingMomento ? <Loader2 size={16} className="animate-spin" /> : <Plus size={18} />}
              Crear Momento
            </button>
          </form>
        )}

        {/* Lista / Pestañas de Momentos creados */}
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-7 h-7 text-red-600 animate-spin" />
          </div>
        ) : momentos.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50">
            <Compass className="w-10 h-10 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              Todavía no has creado ningún momento del juego
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Escribe un nombre arriba y pulsa «Crear Momento» o carga los momentos estándar.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {momentos.map((momento) => {
              const isSelected = momento.id === selectedMomentoId;
              const isEditing = editingMomentoId === momento.id;

              const activeZones = Array.from(
                new Set(momento.acciones.map((a) => getNormalizedZona(a.zona_campo)))
              );

              if (isEditing) {
                return (
                  <div
                    key={momento.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-neutral-950 border-2 border-red-500"
                  >
                    <input
                      type="text"
                      value={editMomentoName}
                      onChange={(e) => setEditMomentoName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRenameMomento(momento.id);
                        if (e.key === 'Escape') setEditingMomentoId(null);
                      }}
                      autoFocus
                      className="bg-transparent text-sm font-bold text-neutral-900 dark:text-white focus:outline-none min-w-[150px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameMomento(momento.id)}
                      className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-500/15 rounded-lg"
                      title="Guardar nombre"
                    >
                      <Check size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingMomentoId(null)}
                      className="p-1 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                      title="Cancelar"
                    >
                      <X size={15} />
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={momento.id}
                  onClick={() => handleSelectMomento(momento.id)}
                  className={`group inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-sm cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-red-600 text-white border-red-600 shadow-sm'
                      : 'bg-neutral-50 dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-red-400 dark:hover:border-red-500/50'
                  }`}
                >
                  <span>{momento.nombre}</span>
                  {activeZones.length > 0 && (
                    <span className="inline-flex items-center gap-1">
                      {activeZones.map((z) => (
                        <span
                          key={z}
                          className={`w-2 h-2 rounded-full ring-1 ring-white/50 ${ZONA_STYLES[z].dot}`}
                          title={getZonaMeta(z).label}
                        />
                      ))}
                    </span>
                  )}
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-xs font-bold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {momento.acciones.length}
                  </span>
                  {!isReadOnly && (
                    <div
                      className={`inline-flex items-center gap-0.5 ml-1 pl-1.5 border-l ${
                        isSelected
                          ? 'border-white/25'
                          : 'border-neutral-200 dark:border-neutral-700 opacity-60 group-hover:opacity-100'
                      }`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMomentoId(momento.id);
                          setEditMomentoName(momento.nombre);
                        }}
                        className={`p-1 rounded-md transition-colors ${
                          isSelected
                            ? 'hover:bg-white/20 text-white'
                            : 'hover:bg-blue-50 dark:hover:bg-blue-500/15 hover:text-blue-500'
                        }`}
                        title="Renombrar momento"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMomento(momento)}
                        className={`p-1 rounded-md transition-colors ${
                          isSelected
                            ? 'hover:bg-white/20 text-white'
                            : 'hover:bg-red-50 dark:hover:bg-red-500/15 hover:text-red-500'
                        }`}
                        title="Eliminar momento"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* PASO 2: Momento seleccionado + Campo interactivo por Zonas + Acciones clasificadas */}
      {selectedMomento && (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl p-5 sm:p-6 shadow-sm border border-neutral-200 dark:border-neutral-800 space-y-6">
          {/* Cabecera del momento */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/30">
                  Momento del Juego
                </span>
                <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
                  {selectedMomento.nombre}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                {selectedMomento.acciones.length === 0
                  ? 'Sin acciones todavía en este momento'
                  : `${selectedMomento.acciones.length} ${
                      selectedMomento.acciones.length === 1
                        ? 'acción clasificada por zona del campo'
                        : 'acciones clasificadas por zona del campo'
                    }`}
              </p>
            </div>

            {!isReadOnly && (
              <button
                type="button"
                onClick={() => openCreateActionModal()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-all shadow-md active:scale-95 shrink-0"
              >
                <Plus size={18} />
                Añadir Acción
              </button>
            )}
          </div>

          {/* Mapa táctico visual del campo por zonas */}
          <CampoZonasInteractivo
            mode="filter"
            selectedZona={selectedZonaFilter}
            onSelectZona={setSelectedZonaFilter}
            counts={zoneCounts}
          />

          {/* Acciones clasificadas según la zona del campo */}
          {selectedMomento.acciones.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50">
              <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-3">
                <MapPin size={26} />
              </div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                No hay acciones en «{selectedMomento.nombre}»
              </h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto mt-1 mb-5">
                Añade acciones eligiendo la zona del campo, una descripción, imagen táctica y vídeo de YouTube.
              </p>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => openCreateActionModal()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors"
                >
                  <Plus size={16} />
                  Añadir primera acción
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {groupedZones.map(({ zona, acciones }) => {
                const styles = ZONA_STYLES[zona.id];

                return (
                  <section
                    key={zona.id}
                    className={`rounded-2xl border ${styles.headerBorder} overflow-hidden bg-neutral-50/40 dark:bg-neutral-950/40`}
                  >
                    {/* Cabecera representativa de la Zona del Campo */}
                    <div
                      className={`px-4 sm:px-5 py-3.5 ${styles.headerBg} border-b ${styles.headerBorder} flex flex-wrap items-center justify-between gap-3`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <MiniCampoZona zona={zona.id} size="md" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className={`text-base sm:text-lg font-bold ${styles.accentText}`}>
                              {zona.label}
                            </h3>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-bold ${styles.badge}`}
                            >
                              {acciones.length} {acciones.length === 1 ? 'acción' : 'acciones'}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-600 dark:text-neutral-400">
                            {zona.sublabel}
                          </p>
                        </div>
                      </div>

                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => openCreateActionModal(zona.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 hover:border-red-400 dark:hover:border-red-500/60 transition-colors shadow-2xs shrink-0"
                        >
                          <Plus size={14} className="text-red-500" />
                          Añadir en {zona.shortLabel}
                        </button>
                      )}
                    </div>

                    {/* Acciones dentro de esta zona */}
                    <div className="p-4 sm:p-5">
                      {acciones.length === 0 ? (
                        <div className="text-center py-8 px-4 rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 text-sm text-neutral-500 dark:text-neutral-400">
                          No hay acciones registradas todavía en <span className="font-semibold">{zona.label}</span>.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                          {acciones.map((accion, index) => {
                            const ytId = getYoutubeVideoId(accion.youtube_url);
                            const hasImage = Boolean(accion.imagen_url);
                            const hasVideo = Boolean(ytId);

                            return (
                              <div
                                key={accion.id}
                                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow"
                              >
                                {/* Cabecera de la Acción */}
                                <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-start justify-between gap-3">
                                  <div className="flex items-start gap-3 min-w-0">
                                    <span className="shrink-0 w-7 h-7 rounded-lg bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 font-bold text-xs flex items-center justify-center mt-0.5">
                                      #{index + 1}
                                    </span>
                                    <div className="min-w-0">
                                      <h4 className="text-base font-bold text-neutral-900 dark:text-white leading-snug break-words">
                                        {accion.titulo || `Acción ${index + 1}`}
                                      </h4>
                                      <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                                          {selectedMomento.nombre}
                                        </span>
                                        <span
                                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${styles.badge}`}
                                        >
                                          <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
                                          {zona.shortLabel}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {!isReadOnly && (
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          openEditActionModal(selectedMomento.id, accion)
                                        }
                                        className="p-2 text-neutral-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors"
                                        title="Editar acción"
                                      >
                                        <Edit2 size={16} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDeleteAction(selectedMomento, accion.id)
                                        }
                                        className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                                        title="Eliminar acción"
                                      >
                                        <Trash2 size={16} />
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {/* Cuerpo de la Acción */}
                                <div className="p-5 space-y-4 flex-1 flex flex-col">
                                  {accion.descripcion && (
                                    <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed">
                                      {accion.descripcion}
                                    </p>
                                  )}

                                  {/* Media: Imagen y/o Vídeo de YouTube */}
                                  {(hasImage || hasVideo) && (
                                    <div
                                      className={`grid gap-4 mt-auto pt-1 ${
                                        hasImage && hasVideo
                                          ? 'grid-cols-1 md:grid-cols-2'
                                          : 'grid-cols-1'
                                      }`}
                                    >
                                      {hasImage && accion.imagen_url && (
                                        <div className="space-y-1.5">
                                          <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                                            <ImageIcon size={13} />
                                            Imagen
                                          </div>
                                          <div
                                            onClick={() =>
                                              setZoomedImage({
                                                url: accion.imagen_url!,
                                                title: accion.titulo || selectedMomento.nombre,
                                              })
                                            }
                                            className="relative group aspect-video rounded-xl overflow-hidden bg-neutral-200/70 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 cursor-zoom-in"
                                          >
                                            <img
                                              src={accion.imagen_url}
                                              alt={accion.titulo || 'Imagen de acción'}
                                              className="w-full h-full object-contain"
                                            />
                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                                              <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 text-white p-2 rounded-full">
                                                <ZoomIn size={18} />
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {hasVideo && ytId && (
                                        <div className="space-y-1.5">
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                                              <Video size={14} className="text-red-500" />
                                              Vídeo
                                            </span>
                                            <a
                                              href={accion.youtube_url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline"
                                            >
                                              Abrir en YouTube
                                              <ExternalLink size={11} />
                                            </a>
                                          </div>
                                          <div className="aspect-video rounded-xl overflow-hidden bg-black border border-neutral-200 dark:border-neutral-800 relative">
                                            <iframe
                                              src={`https://www.youtube.com/embed/${ytId}`}
                                              title={accion.titulo || 'Vídeo de YouTube'}
                                              className="absolute inset-0 w-full h-full"
                                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                              allowFullScreen
                                            />
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Crear / Editar Acción */}
      {isActionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden border border-neutral-200 dark:border-neutral-800">
            <div className="p-5 sm:p-6 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-950">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
                {editingAction ? 'Editar Acción' : 'Nueva Acción del Modelo de Juego'}
              </h3>
              <button
                type="button"
                onClick={() => setIsActionModalOpen(false)}
                className="p-2 rounded-full text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
              {/* Momento del juego */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                  Momento del juego <span className="text-red-500">*</span>
                </label>
                <select
                  value={actionForm.momentoId}
                  onChange={(e) =>
                    setActionForm({ ...actionForm, momentoId: e.target.value })
                  }
                  className="w-full p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  {momentos.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Zona del campo (selector visual interactivo) */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 flex items-center gap-2">
                  <MapPin size={16} className="text-emerald-500" />
                  Zona del campo <span className="text-red-500">*</span>
                </label>
                <CampoZonasInteractivo
                  mode="select"
                  compact
                  selectedZona={actionForm.zona_campo}
                  onSelectZona={(zona) => {
                    if (zona !== 'todas') {
                      setActionForm((prev) => ({ ...prev, zona_campo: zona }));
                    }
                  }}
                />
              </div>

              {/* Título de la acción */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                  Título de la acción
                </label>
                <input
                  type="text"
                  value={actionForm.titulo}
                  onChange={(e) =>
                    setActionForm({ ...actionForm, titulo: e.target.value })
                  }
                  placeholder="Ej: Salida con 3 centrales y pivote descendiendo"
                  className="w-full p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Descripción */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                  Descripción
                </label>
                <textarea
                  value={actionForm.descripcion}
                  onChange={(e) =>
                    setActionForm({ ...actionForm, descripcion: e.target.value })
                  }
                  rows={4}
                  placeholder="Explica comportamientos, consignas tácticas, posicionamiento..."
                  className="w-full p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500 resize-y"
                />
              </div>

              {/* Imagen */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 flex items-center gap-2">
                  <ImageIcon size={16} className="text-neutral-500" />
                  Imagen
                </label>
                <ImageUploader
                  bucket="partidos"
                  folder="modelo-juego"
                  url={actionForm.imagen_url}
                  onUpload={(url) =>
                    setActionForm((prev) => ({ ...prev, imagen_url: url }))
                  }
                  onRemove={() =>
                    setActionForm((prev) => ({ ...prev, imagen_url: null }))
                  }
                  label="Subir imagen o esquema táctico"
                  className="max-h-64"
                />
              </div>

              {/* Vídeo de YouTube */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-700 dark:text-neutral-300 flex items-center gap-2">
                  <Video size={16} className="text-red-500" />
                  Vídeo de YouTube
                </label>
                <input
                  type="url"
                  value={actionForm.youtube_url}
                  onChange={(e) =>
                    setActionForm({ ...actionForm, youtube_url: e.target.value })
                  }
                  placeholder="https://www.youtube.com/watch?v=... o https://youtu.be/..."
                  className="w-full p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                {actionForm.youtube_url.trim() && !previewYoutubeId && (
                  <p className="text-xs text-red-500 font-medium">
                    Enlace de YouTube no reconocido. Usa un enlace de youtube.com o youtu.be.
                  </p>
                )}
                {previewYoutubeId && (
                  <div className="aspect-video rounded-xl overflow-hidden bg-black border border-neutral-200 dark:border-neutral-800 relative mt-2">
                    <iframe
                      src={`https://www.youtube.com/embed/${previewYoutubeId}`}
                      title="Vista previa de YouTube"
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="p-5 sm:p-6 border-t border-neutral-200 dark:border-neutral-800 flex justify-end gap-3 bg-neutral-50 dark:bg-neutral-950">
              <button
                type="button"
                onClick={() => setIsActionModalOpen(false)}
                disabled={savingAction}
                className="px-5 py-2.5 rounded-xl font-bold text-sm text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveAction}
                disabled={savingAction}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-all shadow-md active:scale-95 disabled:opacity-60"
              >
                {savingAction && <Loader2 size={16} className="animate-spin" />}
                {editingAction ? 'Guardar cambios' : 'Guardar acción'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lightbox para ampliar imagen */}
      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setZoomedImage(null)}
              className="absolute -top-11 right-0 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Cerrar"
            >
              <X size={22} />
            </button>
            <img
              src={zoomedImage.url}
              alt={zoomedImage.title}
              className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            {zoomedImage.title && (
              <p className="mt-3 text-sm font-semibold text-white/90">
                {zoomedImage.title}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
