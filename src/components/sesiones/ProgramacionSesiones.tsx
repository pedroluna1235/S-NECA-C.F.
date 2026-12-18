import { useState, useMemo, useRef } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachWeekOfInterval,
  addDays,
  addMonths,
  subMonths,
  isSameWeek,
  parseISO,
} from 'date-fns';
import { es } from 'date-fns/locale';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Brain,
  Target,
  CalendarRange,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import type { ProgramacionData, ProgramacionTipo } from '../../types/sesion';
import { saveProgramacionPeriodo } from '../../lib/programacion';

interface ProgramacionSesionesProps {
  programacion: ProgramacionData;
  usingLocalFallback: boolean;
  onProgramacionChange: (next: ProgramacionData, usingFallback: boolean) => void;
}

function getSeasonStartYear(date: Date): number {
  // Temporada de fútbol: Agosto (mes 7, 0-indexado) a Julio del año siguiente
  return date.getMonth() >= 7 ? date.getFullYear() : date.getFullYear() - 1;
}

function getSeasonMonths(seasonStartYear: number): Date[] {
  const months: Date[] = [];
  for (let i = 0; i < 12; i++) {
    months.push(new Date(seasonStartYear, 7 + i, 1));
  }
  return months;
}

function getWeeksForMonth(monthDate: Date) {
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const mondays = eachWeekOfInterval(
    { start: gridStart, end: gridEnd },
    { weekStartsOn: 1 }
  );

  return mondays.map((monday, idx) => {
    const sunday = addDays(monday, 6);
    return {
      index: idx + 1,
      monday,
      sunday,
      key: format(monday, 'yyyy-MM-dd'),
    };
  });
}

export function ProgramacionSesiones({
  programacion,
  usingLocalFallback,
  onProgramacionChange,
}: ProgramacionSesionesProps) {
  const { role } = useAuth();
  const isReadOnly = role === 'lector';

  const editorRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => new Date(), []);
  const currentMonthKey = format(today, 'yyyy-MM');

  const [seasonStartYear, setSeasonStartYear] = useState<number>(() =>
    getSeasonStartYear(today)
  );
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(currentMonthKey);

  // Inputs para añadir nuevos aspectos
  const [newTechInput, setNewTechInput] = useState('');
  const [weekInputs, setWeekInputs] = useState<Record<string, string>>({});

  // Estado de edición inline
  const [editingItem, setEditingItem] = useState<{
    tipo: ProgramacionTipo;
    periodo: string;
    index: number;
    value: string;
  } | null>(null);

  const [savingKey, setSavingKey] = useState<string | null>(null);

  const seasonMonths = useMemo(
    () => getSeasonMonths(seasonStartYear),
    [seasonStartYear]
  );

  const selectedMonthDate = useMemo(
    () => parseISO(`${selectedMonthKey}-01`),
    [selectedMonthKey]
  );

  const weeksOfSelectedMonth = useMemo(
    () => getWeeksForMonth(selectedMonthDate),
    [selectedMonthDate]
  );

  const selectedMonthTechAspects = programacion.mensual[selectedMonthKey] || [];

  const handleSelectMonth = (monthDate: Date, scrollToEditor = false) => {
    const key = format(monthDate, 'yyyy-MM');
    setSelectedMonthKey(key);
    setSeasonStartYear(getSeasonStartYear(monthDate));
    setEditingItem(null);
    if (scrollToEditor && editorRef.current) {
      editorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStepSeason = (delta: number) => {
    const nextSeasonYear = seasonStartYear + delta;
    setSeasonStartYear(nextSeasonYear);
    const currentSelected = parseISO(`${selectedMonthKey}-01`);
    const nextDate = new Date(
      currentSelected.getFullYear() + delta,
      currentSelected.getMonth(),
      1
    );
    setSelectedMonthKey(format(nextDate, 'yyyy-MM'));
    setEditingItem(null);
  };

  const persistAspectos = async (
    tipo: ProgramacionTipo,
    periodo: string,
    nextList: string[],
    successMessage?: string
  ) => {
    const key = `${tipo}:${periodo}`;
    setSavingKey(key);
    try {
      const { nextData, usingLocalFallback: fallback } = await saveProgramacionPeriodo(
        tipo,
        periodo,
        nextList,
        programacion
      );
      onProgramacionChange(nextData, fallback);
      if (successMessage) {
        toast.success(successMessage);
      }
    } catch (error) {
      console.error('Error guardando programación:', error);
      toast.error('No se pudo guardar el cambio. Inténtalo de nuevo.');
    } finally {
      setSavingKey(null);
    }
  };

  // --- Acciones de Aspectos Técnicos (Mensual) ---
  const handleAddTech = async () => {
    if (isReadOnly) return;
    const text = newTechInput.trim();
    if (!text) return;
    const nextList = [...selectedMonthTechAspects, text];
    setNewTechInput('');
    await persistAspectos('mensual', selectedMonthKey, nextList, 'Aspecto técnico añadido');
  };

  const handleDeleteTech = async (index: number) => {
    if (isReadOnly) return;
    const nextList = selectedMonthTechAspects.filter((_, i) => i !== index);
    await persistAspectos('mensual', selectedMonthKey, nextList, 'Aspecto técnico eliminado');
  };

  // --- Acciones de Aspectos Psicológicos (Semanal) ---
  const handleAddPsych = async (weekKey: string) => {
    if (isReadOnly) return;
    const text = (weekInputs[weekKey] || '').trim();
    if (!text) return;
    const currentList = programacion.semanal[weekKey] || [];
    const nextList = [...currentList, text];
    setWeekInputs((prev) => ({ ...prev, [weekKey]: '' }));
    await persistAspectos('semanal', weekKey, nextList, 'Aspecto psicológico añadido');
  };

  const handleDeletePsych = async (weekKey: string, index: number) => {
    if (isReadOnly) return;
    const currentList = programacion.semanal[weekKey] || [];
    const nextList = currentList.filter((_, i) => i !== index);
    await persistAspectos('semanal', weekKey, nextList, 'Aspecto psicológico eliminado');
  };

  // --- Edición Inline ---
  const handleSaveEdit = async () => {
    if (!editingItem || isReadOnly) return;
    const trimmed = editingItem.value.trim();
    if (!trimmed) {
      setEditingItem(null);
      return;
    }

    const sourceList =
      editingItem.tipo === 'mensual'
        ? programacion.mensual[editingItem.periodo] || []
        : programacion.semanal[editingItem.periodo] || [];

    const nextList = sourceList.map((item, idx) =>
      idx === editingItem.index ? trimmed : item
    );

    const { tipo, periodo } = editingItem;
    setEditingItem(null);
    await persistAspectos(tipo, periodo, nextList, 'Aspecto actualizado');
  };

  return (
    <div className="space-y-5">
      {/* Cabecera compacta + selector de temporada */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <CalendarRange className="w-6 h-6 text-green-600 dark:text-green-400" />
            Programación de la Temporada
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Selecciona un mes y escribe los aspectos técnicos del mes y los psicológicos de cada semana.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedMonthKey !== currentMonthKey && (
            <button
              type="button"
              onClick={() => handleSelectMonth(today)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              Mes actual
            </button>
          )}
          <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800/80 p-1 rounded-xl border border-neutral-200 dark:border-neutral-700">
            <button
              type="button"
              onClick={() => handleStepSeason(-1)}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 transition-colors"
              title="Temporada anterior"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="px-3 text-sm font-bold text-neutral-900 dark:text-white whitespace-nowrap">
              Temp. {seasonStartYear}/{String(seasonStartYear + 1).slice(-2)}
            </span>
            <button
              type="button"
              onClick={() => handleStepSeason(1)}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 transition-colors"
              title="Temporada siguiente"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Selector rápido de meses en 1 fila */}
      <div className="flex flex-wrap gap-1.5">
        {seasonMonths.map((monthDate) => {
          const mKey = format(monthDate, 'yyyy-MM');
          const isSelected = mKey === selectedMonthKey;
          const isCurrent = mKey === currentMonthKey;
          const hasTech = (programacion.mensual[mKey]?.length || 0) > 0;
          const monthWeeks = getWeeksForMonth(monthDate);
          const hasPsych = monthWeeks.some(
            (w) => (programacion.semanal[w.key]?.length || 0) > 0
          );

          return (
            <button
              key={mKey}
              type="button"
              onClick={() => handleSelectMonth(monthDate)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold capitalize transition-all flex items-center gap-1.5 border ${
                isSelected
                  ? 'bg-green-600 text-white border-green-600 shadow-sm'
                  : 'bg-neutral-50 dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-green-400 dark:hover:border-green-500/50'
              }`}
              title={format(monthDate, 'MMMM yyyy', { locale: es })}
            >
              <span>{format(monthDate, 'MMM', { locale: es }).replace('.', '')}</span>
              {(hasTech || hasPsych) && (
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSelected ? 'bg-white' : 'bg-green-500'
                  }`}
                />
              )}
              {isCurrent && !hasTech && !hasPsych && (
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSelected ? 'bg-white' : 'bg-red-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Panel de edición del mes seleccionado (visible de inmediato) */}
      <div
        ref={editorRef}
        className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/80 overflow-hidden"
      >
        {/* Cabecera del mes seleccionado */}
        <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white capitalize">
              {format(selectedMonthDate, 'MMMM yyyy', { locale: es })}
            </h3>
            {selectedMonthKey === currentMonthKey && (
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/30">
                Mes actual
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleSelectMonth(subMonths(selectedMonthDate, 1))}
              className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title="Mes anterior"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => handleSelectMonth(addMonths(selectedMonthDate, 1))}
              className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title="Mes siguiente"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Dos columnas: Aspectos Técnicos del mes + Aspectos Psicológicos por semana */}
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Columna izquierda: Aspectos Técnicos del mes */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col gap-4 h-full">
              <div>
                <h4 className="font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-green-600 dark:text-green-400" />
                  Aspectos Técnicos del Mes
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Saldrán en verde al lado de{' '}
                  <span className="capitalize font-medium">
                    {format(selectedMonthDate, 'MMMM yyyy', { locale: es })}
                  </span>{' '}
                  en el calendario.
                </p>
              </div>

              {/* Formulario para añadir aspecto técnico (arriba para escribir de inmediato) */}
              {!isReadOnly && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddTech();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={newTechInput}
                    onChange={(e) => setNewTechInput(e.target.value)}
                    placeholder="Ej: Control orientado, pase interior..."
                    className="flex-1 bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-xl px-3.5 py-2 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <button
                    type="submit"
                    disabled={!newTechInput.trim() || savingKey === `mensual:${selectedMonthKey}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors shrink-0"
                  >
                    <Plus size={16} />
                    Añadir
                  </button>
                </form>
              )}

              {/* Lista de aspectos técnicos */}
              <div className="space-y-2 flex-1">
                {selectedMonthTechAspects.length === 0 ? (
                  <div className="py-6 px-4 text-center rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 text-xs sm:text-sm text-neutral-400 dark:text-neutral-500">
                    Aún no hay aspectos técnicos para este mes.
                  </div>
                ) : (
                  selectedMonthTechAspects.map((aspecto, idx) => {
                    const isEditing =
                      editingItem?.tipo === 'mensual' &&
                      editingItem.periodo === selectedMonthKey &&
                      editingItem.index === idx;

                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 group"
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-1.5 flex-1">
                            <input
                              type="text"
                              value={editingItem.value}
                              onChange={(e) =>
                                setEditingItem({ ...editingItem, value: e.target.value })
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveEdit();
                                if (e.key === 'Escape') setEditingItem(null);
                              }}
                              autoFocus
                              className="flex-1 bg-white dark:bg-neutral-950 border border-green-400 dark:border-green-500 rounded-lg px-2.5 py-1 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                            <button
                              type="button"
                              onClick={handleSaveEdit}
                              className="p-1.5 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-500/20 rounded-lg"
                              title="Guardar"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingItem(null)}
                              className="p-1.5 text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg"
                              title="Cancelar"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                              <span className="text-sm font-semibold text-green-800 dark:text-green-300 break-words">
                                {aspecto}
                              </span>
                            </div>
                            {!isReadOnly && (
                              <div className="flex items-center gap-1 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingItem({
                                      tipo: 'mensual',
                                      periodo: selectedMonthKey,
                                      index: idx,
                                      value: aspecto,
                                    })
                                  }
                                  className="p-1.5 text-neutral-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-white/70 dark:hover:bg-neutral-900/60 transition-colors"
                                  title="Editar"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTech(idx)}
                                  className="p-1.5 text-neutral-500 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-white/70 dark:hover:bg-neutral-900/60 transition-colors"
                                  title="Eliminar"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Columna derecha: Aspectos Psicológicos por Semana */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col gap-3">
              <div>
                <h4 className="font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                  <Brain className="w-5 h-5 text-green-600 dark:text-green-400" />
                  Aspectos Psicológicos por Semana
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Saldrán en verde a la izquierda de cada lunes en el calendario.
                </p>
              </div>

              <div className="space-y-2.5">
                {weeksOfSelectedMonth.map((week) => {
                  const psychList = programacion.semanal[week.key] || [];
                  const isCurrentWeek = isSameWeek(today, week.monday, {
                    weekStartsOn: 1,
                  });
                  const inputValue = weekInputs[week.key] || '';

                  return (
                    <div
                      key={week.key}
                      className={`p-3 rounded-xl border transition-colors ${
                        isCurrentWeek
                          ? 'border-red-300 dark:border-red-500/40 bg-red-50/20 dark:bg-red-500/5'
                          : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-neutral-200/80 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                            Semana {week.index}
                          </span>
                          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 capitalize">
                            Lun {format(week.monday, 'd MMM', { locale: es })} – Dom{' '}
                            {format(week.sunday, 'd MMM', { locale: es })}
                          </span>
                        </div>
                        {isCurrentWeek && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400">
                            Semana actual
                          </span>
                        )}
                      </div>

                      {/* Chips de aspectos psicológicos de la semana */}
                      {psychList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {psychList.map((aspecto, idx) => {
                            const isEditing =
                              editingItem?.tipo === 'semanal' &&
                              editingItem.periodo === week.key &&
                              editingItem.index === idx;

                            if (isEditing) {
                              return (
                                <div
                                  key={idx}
                                  className="flex items-center gap-1 bg-white dark:bg-neutral-900 border border-green-500 rounded-lg px-2 py-1 w-full sm:w-auto"
                                >
                                  <input
                                    type="text"
                                    value={editingItem.value}
                                    onChange={(e) =>
                                      setEditingItem({
                                        ...editingItem,
                                        value: e.target.value,
                                      })
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveEdit();
                                      if (e.key === 'Escape') setEditingItem(null);
                                    }}
                                    autoFocus
                                    className="bg-transparent text-xs font-medium text-neutral-900 dark:text-white focus:outline-none min-w-[140px]"
                                  />
                                  <button
                                    type="button"
                                    onClick={handleSaveEdit}
                                    className="p-1 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-500/20 rounded"
                                    title="Guardar"
                                  >
                                    <Check size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingItem(null)}
                                    className="p-1 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded"
                                    title="Cancelar"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              );
                            }

                            return (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-500/30 group"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                                <span>{aspecto}</span>
                                {!isReadOnly && (
                                  <span className="inline-flex items-center gap-0.5 ml-1 pl-1 border-l border-green-200 dark:border-green-500/30">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEditingItem({
                                          tipo: 'semanal',
                                          periodo: week.key,
                                          index: idx,
                                          value: aspecto,
                                        })
                                      }
                                      className="p-0.5 text-green-700/70 dark:text-green-400/70 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                      title="Editar"
                                    >
                                      <Edit2 size={12} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeletePsych(week.key, idx)}
                                      className="p-0.5 text-green-700/70 dark:text-green-400/70 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                      title="Eliminar"
                                    >
                                      <X size={13} />
                                    </button>
                                  </span>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Input para añadir aspecto psicológico a esta semana */}
                      {!isReadOnly ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleAddPsych(week.key);
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={inputValue}
                            onChange={(e) =>
                              setWeekInputs((prev) => ({
                                ...prev,
                                [week.key]: e.target.value,
                              }))
                            }
                            placeholder="Ej: Concentración, gestión del error, comunicación..."
                            className="flex-1 bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-lg px-3 py-1.5 text-xs sm:text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                          />
                          <button
                            type="submit"
                            disabled={!inputValue.trim() || savingKey === `semanal:${week.key}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors shrink-0"
                          >
                            <Plus size={14} />
                            Añadir
                          </button>
                        </form>
                      ) : psychList.length === 0 ? (
                        <p className="text-xs italic text-neutral-400 dark:text-neutral-600">
                          Sin aspectos psicológicos asignados
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Aviso discreto si la tabla aún no existe en Supabase */}
      {usingLocalFallback && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div>
            <span className="font-semibold">Guardado local activo:</span> falta crear la tabla{' '}
            <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 font-mono">
              programacion_sesiones
            </code>{' '}
            en Supabase (<code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 font-mono">setup_programacion.sql</code>). Mientras tanto, todo lo que escribas se guarda localmente y se sincronizará automáticamente cuando la tabla exista.
          </div>
        </div>
      )}

      {/* Resumen general de los 12 meses de la temporada */}
      <div className="space-y-3 pt-2">
        <h3 className="text-sm font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
          Resumen de la Temporada {seasonStartYear}/{String(seasonStartYear + 1).slice(-2)}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {seasonMonths.map((monthDate) => {
            const mKey = format(monthDate, 'yyyy-MM');
            const isSelected = mKey === selectedMonthKey;
            const isCurrent = mKey === currentMonthKey;
            const techList = programacion.mensual[mKey] || [];
            const monthWeeks = getWeeksForMonth(monthDate);
            const filledWeeksCount = monthWeeks.filter(
              (w) => (programacion.semanal[w.key]?.length || 0) > 0
            ).length;

            return (
              <button
                key={mKey}
                type="button"
                onClick={() => handleSelectMonth(monthDate, true)}
                className={`text-left p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between min-h-[100px] ${
                  isSelected
                    ? 'border-green-500 ring-2 ring-green-500/20 bg-green-50/50 dark:bg-green-500/10'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950 hover:border-green-400/60 dark:hover:border-green-500/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-bold text-sm text-neutral-900 dark:text-white capitalize truncate">
                      {format(monthDate, 'MMMM', { locale: es })}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isCurrent && (
                        <span className="w-2 h-2 rounded-full bg-red-500" title="Mes actual" />
                      )}
                      <span className="text-xs font-medium text-neutral-400 dark:text-neutral-500">
                        {format(monthDate, 'yyyy')}
                      </span>
                    </div>
                  </div>

                  {techList.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {techList.slice(0, 2).map((aspecto, idx) => (
                        <span
                          key={idx}
                          className="inline-block max-w-full truncate px-2 py-0.5 rounded-md text-[11px] font-semibold bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 border border-green-200/80 dark:border-green-500/30"
                          title={aspecto}
                        >
                          {aspecto}
                        </span>
                      ))}
                      {techList.length > 2 && (
                        <span className="px-1.5 py-0.5 rounded-md text-[11px] font-bold bg-green-100/70 dark:bg-green-500/15 text-green-700 dark:text-green-400">
                          +{techList.length - 2}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] italic text-neutral-400 dark:text-neutral-600">
                      Sin aspectos técnicos
                    </p>
                  )}
                </div>

                <div className="mt-2 pt-2 border-t border-neutral-200/60 dark:border-neutral-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-neutral-500 dark:text-neutral-400">Psicológico</span>
                  <span
                    className={
                      filledWeeksCount > 0
                        ? 'font-bold text-green-600 dark:text-green-400'
                        : 'text-neutral-400 dark:text-neutral-600'
                    }
                  >
                    {filledWeeksCount}/{monthWeeks.length} sem.
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
