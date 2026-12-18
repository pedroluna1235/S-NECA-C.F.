import { Fragment, useState } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  isToday,
  startOfWeek,
  endOfWeek,
  parseISO
} from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ModalNuevaSesion } from './ModalNuevaSesion';
import type { Sesion } from '../../pages/Sesiones';
import type { Match } from '../MatchCard';
import type { ProgramacionData } from '../../types/sesion';

interface CalendarioSesionesProps {
  sesiones: Sesion[];
  partidos?: Match[];
  programacion?: ProgramacionData;
  onSesionAdded: () => void;
}

export function CalendarioSesiones({
  sesiones,
  partidos = [],
  programacion = { mensual: {}, semanal: {} },
  onSesionAdded,
}: CalendarioSesionesProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const dateFormat = "MMMM yyyy";
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const currentMonthKey = format(currentDate, 'yyyy-MM');
  const monthTechnicalAspects = programacion.mensual[currentMonthKey] || [];

  const hasAnyWeeklyPsych = weeks.some((week) => {
    const mondayKey = format(week[0], 'yyyy-MM-dd');
    return (programacion.semanal[mondayKey]?.length || 0) > 0;
  });

  const gridColsClass = hasAnyWeeklyPsych
    ? 'grid grid-cols-[64px_repeat(7,minmax(0,1fr))] sm:grid-cols-[72px_repeat(7,minmax(0,1fr))] lg:grid-cols-[84px_repeat(7,minmax(0,1fr))]'
    : 'grid grid-cols-7';

  const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
    setIsModalOpen(true);
  };

  const getSesionesParaDia = (day: Date) => {
    return sesiones.filter(s => isSameDay(parseISO(s.fecha), day));
  };

  const getPartidosParaDia = (day: Date) => {
    return partidos.filter(p => isSameDay(parseISO(p.fecha), day));
  };

  return (
    <div className="flex flex-col h-full">
      {/* Calendar Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3 min-w-0 flex-1">
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white capitalize shrink-0">
            {format(currentDate, dateFormat, { locale: es })}
          </h2>
          {monthTechnicalAspects.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {monthTechnicalAspects.map((aspecto, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-500/30"
                  title={`Aspecto técnico: ${aspecto}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                  {aspecto}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-neutral-600 dark:text-neutral-400"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-neutral-600 dark:text-neutral-400"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Calendar Wrapper (permite scroll horizontal en pantallas pequeñas si hay columna psicológica) */}
      <div className={hasAnyWeeklyPsych ? 'overflow-x-auto pb-1 flex-1 flex flex-col' : 'flex-1 flex flex-col'}>
        <div className={hasAnyWeeklyPsych ? 'min-w-[640px] flex-1 flex flex-col' : 'flex-1 flex flex-col'}>
          {/* Week Days Header */}
          <div className={`${gridColsClass} gap-1 sm:gap-2 mb-2`}>
            {hasAnyWeeklyPsych && (
              <div className="text-center font-medium text-[11px] text-green-600/80 dark:text-green-400/80 py-2 truncate px-1">
                Psicológico
              </div>
            )}
            {weekDays.map((day, i) => (
              <div key={i} className="text-center font-semibold text-sm text-neutral-500 dark:text-neutral-400 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className={`${gridColsClass} gap-1 sm:gap-2 flex-1`}>
            {weeks.map((week, weekIdx) => {
              const mondayKey = format(week[0], 'yyyy-MM-dd');
              const weekPsychAspects = programacion.semanal[mondayKey] || [];

              return (
                <Fragment key={mondayKey || weekIdx}>
                  {/* Columna compacta de aspectos psicológicos a la izquierda del lunes */}
                  {hasAnyWeeklyPsych && (
                    <div className="flex flex-col justify-center gap-1 pr-1">
                      {weekPsychAspects.map((aspecto, idx) => (
                        <div
                          key={idx}
                          className="px-2 py-1 rounded-md text-[10px] sm:text-[11px] font-medium leading-tight bg-green-50/80 dark:bg-green-500/10 text-green-700 dark:text-green-400 border border-green-200/70 dark:border-green-500/20 break-words"
                          title={`Aspecto psicológico: ${aspecto}`}
                        >
                          {aspecto}
                        </div>
                      ))}
                    </div>
                  )}

                  {week.map((day, dayIdx) => {
                    const daySesiones = getSesionesParaDia(day);
                    const dayPartidos = getPartidosParaDia(day);
                    const hasEventos = daySesiones.length > 0 || dayPartidos.length > 0;
                    const isCurrentMonth = isSameMonth(day, monthStart);

                    return (
                      <div
                        key={`${weekIdx}-${dayIdx}`}
                        onClick={() => handleDayClick(day)}
                        className={`
                          min-h-[80px] sm:min-h-[100px] p-1.5 sm:p-2 rounded-xl border flex flex-col cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5
                          ${!isCurrentMonth ? 'opacity-40 bg-neutral-50 dark:bg-neutral-900/50 border-transparent' : 'bg-white dark:bg-neutral-950 border-neutral-100 dark:border-neutral-800'}
                          ${isToday(day) ? 'ring-2 ring-red-500 border-transparent' : ''}
                          hover:border-red-300 dark:hover:border-red-500/50
                        `}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
                            isToday(day) ? 'bg-red-600 text-white' : 'text-neutral-700 dark:text-neutral-300'
                          }`}>
                            {format(day, 'd')}
                          </span>
                          
                          {hasEventos && (
                            <span className="flex h-2 w-2 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                            </span>
                          )}
                        </div>
                        
                        <div className="flex-1 overflow-y-auto flex flex-col gap-1 mt-1 scrollbar-hide">
                          {dayPartidos.map((partido) => {
                            return (
                              <div 
                                key={partido.id} 
                                className="text-[11px] leading-tight truncate bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 px-1.5 py-1 rounded-md border border-blue-100 dark:border-blue-500/20 flex items-center gap-1.5"
                                title={`${partido.tipo} vs ${partido.rival?.nombre || 'Rival'}`}
                              >
                                {partido.rival?.escudo_url ? (
                                  <img src={partido.rival.escudo_url} alt={partido.rival.nombre} className="w-4 h-4 object-contain shrink-0" />
                                ) : (
                                  <div className="w-4 h-4 shrink-0 rounded-full bg-blue-200 dark:bg-blue-800 flex items-center justify-center text-[9px] font-bold">
                                    {partido.rival?.nombre?.charAt(0) || '?'}
                                  </div>
                                )}
                                <span className="truncate flex-1 font-semibold">{partido.rival?.nombre || 'Rival'}</span>
                              </div>
                            );
                          })}
                          {daySesiones.map((sesion) => (
                            <div 
                              key={sesion.id} 
                              className="text-[11px] leading-tight line-clamp-2 break-words bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 px-1.5 py-1 rounded-md border border-red-100 dark:border-red-500/20"
                              title={sesion.titulo}
                            >
                              {sesion.titulo}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {isModalOpen && selectedDate && (
        <ModalNuevaSesion
          fecha={selectedDate}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            onSesionAdded();
          }}
        />
      )}
    </div>
  );
}
