import React, { useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Plus,
  Printer,
} from 'lucide-react';
import { ComputedPlannerDay, PlannerMonth } from '../types';
import {
  getColorMeta,
  SHIFT_META,
  WEEKDAY_NAMES,
  WEEKDAY_SHORT,
} from '../utils/plannerEngine';

interface Props {
  months: PlannerMonth[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetToday: () => void;
  onSelectDay: (day: ComputedPlannerDay) => void;
}

export const PlannerCalendar: React.FC<Props> = ({
  months,
  onPrevMonth,
  onNextMonth,
  onResetToday,
  onSelectDay,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'cards'>('grid');

  const renderPlannerCell = (day: ComputedPlannerDay, showWeekdayName = false) => {
    const shiftMeta = SHIFT_META[day.shift];
    const mobileShiftShort =
      day.shift === 'dia'
        ? 'Día'
        : day.shift === 'noche'
        ? 'Noche'
        : day.shift === 'saliente'
        ? 'Sal.'
        : day.shift === 'libre'
        ? 'Libre'
        : day.shift === 'reemplazo'
        ? 'Extra'
        : '—';

    const bottomStripCls =
      day.legalType === 'feriado'
        ? 'bg-rose-100/95 text-rose-800 border-t border-rose-200 font-bold'
        : day.legalType === 'fin_de_semana'
        ? 'bg-purple-50/90 text-purple-700 border-t border-purple-100 font-medium'
        : 'bg-stone-100/90 text-stone-600 border-t border-stone-200/80 font-medium';

    return (
      <div
        key={day.dateStr}
        onClick={() => onSelectDay(day)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectDay(day);
          }
        }}
        className={`group flex flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border bg-white transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
          day.isToday
            ? 'border-rose-500 ring-2 ring-rose-300 shadow-sm'
            : day.legalType === 'feriado'
            ? 'border-rose-300'
            : 'border-stone-200/90 hover:border-rose-300'
        } ${viewMode === 'grid' ? 'min-h-[116px] sm:min-h-[168px]' : 'min-h-[140px]'}`}
      >
        {/* FRANJA 1 (ARRIBA): Número + Día de la semana (siempre legible) + TURNO */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1 border-b px-1 sm:px-2 py-1 sm:py-1.5 ${shiftMeta.stripClass}`}
        >
          <div className="flex items-center justify-between sm:justify-start gap-1">
            <span
              className={`inline-flex h-5 min-w-5 sm:h-6 sm:min-w-6 items-center justify-center rounded-md sm:rounded-lg px-0.5 sm:px-1 text-[11px] sm:text-xs font-black ${
                day.isToday
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white/85 text-slate-800'
              }`}
            >
              {day.dayOfMonth}
            </span>
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-tight opacity-90">
              {showWeekdayName ? WEEKDAY_NAMES[day.dayOfWeek] : WEEKDAY_SHORT[day.dayOfWeek]}
            </span>
          </div>

          <span className="truncate text-[10px] sm:text-xs font-extrabold leading-tight text-center sm:text-right">
            {shiftMeta.emoji}{' '}
            <span className="sm:hidden">{mobileShiftShort}</span>
            <span className="hidden sm:inline">{shiftMeta.shortLabel}</span>
            {day.isManualOverride ? '*' : ''}
          </span>
        </div>

        {/* FRANJAS 2 y 3 (CENTRO): MÚLTIPLES COMPROMISOS / EVENTOS DE DISTINTO COLOR */}
        <div className="flex-1 flex flex-col gap-1 p-1 sm:p-1.5 bg-white">
          {day.events.length === 0 ? (
            <div className="flex-1 flex items-center justify-center rounded-lg sm:rounded-xl border border-dashed border-stone-200/80 px-1 py-1.5 text-[10px] sm:text-[11px] text-stone-400 group-hover:border-rose-200 group-hover:text-rose-500 transition">
              <Plus className="h-3 w-3 shrink-0 sm:mr-0.5" />
              <span className="hidden sm:inline">Agregar compromiso</span>
            </div>
          ) : (
            <>
              {day.events.map((ev) => {
                const colorMeta = getColorMeta(ev.color);
                return (
                  <div
                    key={ev.id}
                    title={`${ev.time ? ev.time + ' - ' : ''}${ev.title}`}
                    className={`flex items-center justify-between gap-0.5 sm:gap-1 rounded-md sm:rounded-lg border px-1 sm:px-1.5 py-0.5 sm:py-1 text-[9px] sm:text-[11px] font-bold leading-tight shadow-2xs ${colorMeta.chipClass}`}
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      <span
                        className={`h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full ${colorMeta.dotClass}`}
                      />
                      <span className="truncate">
                        {ev.time ? `${ev.time} ` : ''}
                        {ev.title}
                      </span>
                    </div>
                    {ev.remindDayBefore && (
                      <Bell
                        className="hidden sm:inline h-2.5 w-2.5 shrink-0 opacity-75"
                        aria-label="Recordatorio día anterior activo"
                      />
                    )}
                  </div>
                );
              })}

              <div className="mt-auto pt-0.5 hidden sm:flex justify-end">
                <span className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-rose-500 opacity-80 group-hover:bg-rose-50 group-hover:opacity-100">
                  <Plus className="h-2.5 w-2.5" /> otro
                </span>
              </div>
            </>
          )}
        </div>

        {/* FRANJA 4 (ABAJO): FERIADO / DÍA HÁBIL / FIN DE SEMANA */}
        <div className={`px-1 sm:px-2 py-0.5 sm:py-1 text-center text-[9px] sm:text-[11px] truncate ${bottomStripCls}`}>
          <span className="sm:hidden">
            {day.legalType === 'feriado'
              ? '⭐ Feriado'
              : day.legalType === 'fin_de_semana'
              ? 'Fin sem.'
              : 'Hábil'}
          </span>
          <span className="hidden sm:inline">{day.legalLabel}</span>
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-5">
      {/* Barra de controles del Planner y leyenda de turnos */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-rose-200/80 bg-white/95 px-4 py-3 shadow-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevMonth}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Mes ant.
          </button>
          <button
            type="button"
            onClick={onResetToday}
            className="rounded-xl border border-rose-300 bg-rose-100/80 px-3 py-1.5 text-xs font-extrabold text-rose-800 hover:bg-rose-200/70 cursor-pointer"
          >
            Ir a Hoy
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
          >
            Mes sig. <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Leyenda rápida pastel */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          {(['dia', 'noche', 'saliente', 'libre'] as const).map((k) => (
            <span
              key={k}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 ${SHIFT_META[k].stripClass}`}
            >
              {SHIFT_META[k].emoji} {SHIFT_META[k].shortLabel}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-rose-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Calendario
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-rose-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Lista diaria
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-stone-100 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Imprimir
          </button>
        </div>
      </div>

      {/* Renderizado de cada mes */}
      <div className="space-y-8">
        {months.map((m) => (
          <article
            key={`${m.year}-${m.month}`}
            className="rounded-3xl border border-rose-200/80 bg-white/90 shadow-md shadow-rose-100/50"
          >
            {/* Cabecera del mes con resumen de turnos y compromisos */}
            <header className="flex flex-wrap items-center justify-between gap-3 rounded-t-3xl border-b border-rose-100 bg-gradient-to-r from-rose-50 via-pink-50/60 to-violet-50 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="h-5 w-5 text-rose-500" />
                <h3 className="text-lg sm:text-xl font-black text-slate-800">
                  {m.monthName}{' '}
                  <span className="font-semibold text-rose-500">{m.year}</span>
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                <span className="rounded-xl border border-amber-300 bg-amber-100/80 px-2.5 py-1 text-amber-900">
                  ☀️ {m.counts.dia} Día
                </span>
                <span className="rounded-xl border border-indigo-300 bg-indigo-100/80 px-2.5 py-1 text-indigo-900">
                  🌙 {m.counts.noche} Noche
                </span>
                <span className="rounded-xl border border-orange-300 bg-orange-100/80 px-2.5 py-1 text-orange-900">
                  🌅 {m.counts.saliente} Saliente
                </span>
                <span className="rounded-xl border border-emerald-300 bg-emerald-100/80 px-2.5 py-1 text-emerald-900">
                  🌿 {m.counts.libre} Libre
                </span>
                {m.counts.events > 0 && (
                  <span className="rounded-xl border border-rose-300 bg-rose-100 px-2.5 py-1 text-rose-900">
                    📌 {m.counts.events} Compromiso(s)
                  </span>
                )}
              </div>
            </header>

            {viewMode === 'grid' ? (
              <div className="w-full p-1.5 sm:p-4 space-y-1.5 sm:space-y-2">
                {/* Encabezado Lunes a Domingo fijo al bajar (sticky) y adaptado a toda la pantalla del teléfono */}
                <div className="sticky top-0 z-20 grid grid-cols-7 gap-1 sm:gap-2 rounded-xl sm:rounded-2xl bg-white/95 py-1.5 sm:py-2 text-center text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-500 shadow-xs backdrop-blur">
                  {WEEKDAY_SHORT.map((wd, idx) => (
                    <div
                      key={wd}
                      className={`rounded-lg sm:rounded-xl py-1 sm:py-1.5 ${
                        idx >= 5 ? 'bg-purple-100/90 text-purple-800' : 'bg-stone-100 text-slate-700'
                      }`}
                    >
                      <span className="sm:hidden">{wd}</span>
                      <span className="hidden sm:inline">{WEEKDAY_NAMES[idx]}</span>
                    </div>
                  ))}
                </div>

                {/* Filas semanales con las 7 columnas completas visibles en celular */}
                {m.weeks.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-cols-7 gap-1 sm:gap-2">
                    {week.map((day, dIdx) => {
                      if (!day) {
                        return (
                          <div
                            key={`empty-${dIdx}`}
                            className="min-h-[116px] sm:min-h-[168px] rounded-xl sm:rounded-2xl border border-dashed border-stone-200/50 bg-stone-50/40"
                          />
                        );
                      }
                      return renderPlannerCell(day, false);
                    })}
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
                {m.weeks
                  .flat()
                  .filter((d): d is ComputedPlannerDay => d !== null)
                  .map((day) => renderPlannerCell(day, true))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
};
