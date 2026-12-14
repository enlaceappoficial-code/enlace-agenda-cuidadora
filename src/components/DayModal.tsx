import React, { useState } from 'react';
import { Bell, Clock, Plus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import { ComputedPlannerDay, EventColorKey, PlannerEvent, ShiftKind } from '../types';
import {
  EVENT_COLORS,
  formatReadableDate,
  getColorMeta,
  QUICK_COMMITMENT_SUGGESTIONS,
  SHIFT_META,
} from '../utils/plannerEngine';

interface Props {
  day: ComputedPlannerDay;
  onClose: () => void;
  onAddEvent: (ev: PlannerEvent) => void;
  onDeleteEvent: (id: string) => void;
  onSetManualShift: (dateStr: string, kind: ShiftKind | null) => void;
}

const SHIFT_OPTIONS: ShiftKind[] = ['dia', 'noche', 'saliente', 'libre', 'reemplazo', 'sin_turno'];

export const DayModal: React.FC<Props> = ({
  day,
  onClose,
  onAddEvent,
  onDeleteEvent,
  onSetManualShift,
}) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [color, setColor] = useState<EventColorKey>(() => {
    // Elegir por defecto un color distinto a los que ya están en este mismo día
    const used = new Set(day.events.map((e) => e.color));
    const available = EVENT_COLORS.find((c) => !used.has(c.key));
    return available ? available.key : 'rose';
  });
  const [remindDayBefore, setRemindDayBefore] = useState(true);
  const [yearly, setYearly] = useState(false);
  const [notes, setNotes] = useState('');

  const shiftMeta = SHIFT_META[day.shift];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newEv: PlannerEvent = {
      id: crypto.randomUUID(),
      date: day.dateStr,
      time,
      title: title.trim(),
      color,
      remindDayBefore,
      yearly,
      notes: notes.trim() || undefined,
    };
    onAddEvent(newEv);

    // Preseleccionar automáticamente otro color distinto por si agrega un 2do o 3er compromiso seguido
    const usedNext = new Set([...day.events.map((x) => x.color), color]);
    const nextColor = EVENT_COLORS.find((c) => !usedNext.has(c.key));
    if (nextColor) setColor(nextColor.key);

    setTitle('');
    setTime('');
    setNotes('');
    setYearly(false);
  };

  return (
    <div
      onClick={onClose}
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 p-3 sm:p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl border border-rose-200 bg-[#fffdfd] p-5 shadow-2xl space-y-5"
      >
        {/* Encabezado de la casilla seleccionada */}
        <div className="flex items-start justify-between gap-3 border-b border-rose-100 pb-3.5">
          <div>
            <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700">
              {day.legalLabel}
            </span>
            <h3 className="mt-1 text-lg sm:text-xl font-black text-slate-800">
              {formatReadableDate(day.dateStr)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-stone-100 p-2 text-slate-500 hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Turno que toca este día + cambio manual opcional */}
        <div className={`rounded-2xl border p-3.5 space-y-2.5 ${shiftMeta.stripClass}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                Turno en este día
              </span>
              <p className="text-base font-black">
                {shiftMeta.emoji} {day.shiftStepLabel}
              </p>
            </div>
            {day.isManualOverride && (
              <button
                type="button"
                onClick={() => onSetManualShift(day.dateStr, null)}
                className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs hover:bg-white cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Volver al ciclo
              </button>
            )}
          </div>

          <div className="pt-1 border-t border-black/10">
            <span className="block text-[11px] font-semibold opacity-80 mb-1.5">
              ¿Haces reemplazo o cambiaste turno solo por este día?
            </span>
            <div className="flex flex-wrap gap-1">
              {SHIFT_OPTIONS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onSetManualShift(day.dateStr, k)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                    day.shift === k && day.isManualOverride
                      ? 'border-slate-800 bg-slate-800 text-white'
                      : 'border-black/10 bg-white/80 text-slate-800 hover:bg-white'
                  }`}
                >
                  {SHIFT_META[k].emoji} {SHIFT_META[k].shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lista de compromisos ya agendados en esta casilla */}
        <div className="space-y-2">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Compromisos en esta casilla ({day.events.length})
          </h4>

          {day.events.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-stone-200 bg-stone-50/70 p-3 text-center text-xs text-slate-500">
              Aún no hay compromisos en este día. Puedes agregar uno o varios abajo con colores distintos.
            </p>
          ) : (
            <ul className="space-y-2">
              {day.events.map((ev) => {
                const cMeta = getColorMeta(ev.color);
                return (
                  <li
                    key={ev.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-3 ${cMeta.chipClass}`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${cMeta.dotClass}`} />
                        {ev.time && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-white/75 px-1.5 py-0.5 text-xs font-black">
                            <Clock className="h-3 w-3" /> {ev.time}
                          </span>
                        )}
                        <span className="text-sm font-extrabold">{ev.title}</span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] opacity-85">
                        {ev.remindDayBefore && (
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Bell className="h-3 w-3" /> Aviso el día anterior activo
                          </span>
                        )}
                        {ev.yearly && <span>· Se repite cada año</span>}
                        {ev.notes && <span>· {ev.notes}</span>}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      aria-label="Eliminar compromiso"
                      className="rounded-xl bg-white/75 p-1.5 text-rose-700 hover:bg-white cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Formulario para agregar otro compromiso con su propio color */}
        <form
          onSubmit={handleSubmit}
          className="space-y-3.5 rounded-2xl border border-rose-200 bg-rose-50/40 p-4"
        >
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-700">
            <Sparkles className="h-4 w-4" />
            Agregar compromiso a este día
          </p>

          {/* Sugerencias rápidas de 1 toque */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_COMMITMENT_SUGGESTIONS.map((sug) => (
              <button
                key={sug.label}
                type="button"
                onClick={() => {
                  setTitle(sug.label);
                  setColor(sug.color);
                  if (sug.label.includes('Cumpleaños')) setYearly(true);
                }}
                className="rounded-xl border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-rose-400 hover:bg-rose-50 cursor-pointer"
              >
                {sug.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Compromiso / Evento *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Control médico, Retirar receta, Reunión..."
                value={title}
                maxLength={60}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:border-rose-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Hora (opcional)
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-rose-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Paleta de 8 colores distintos para diferenciar eventos del mismo día */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
              Elige un color para diferenciarlo de otros eventos del día:
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {EVENT_COLORS.map((c) => {
                const selected = color === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setColor(c.key)}
                    title={`${c.name} (${c.suggestedUse})`}
                    className={`flex flex-col items-center justify-center rounded-xl border py-1.5 px-1 text-[10px] font-bold transition cursor-pointer ${
                      c.chipClass
                    } ${selected ? c.activeRingClass : 'opacity-80 hover:opacity-100'}`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full ${c.dotClass} mb-0.5`} />
                    <span className="truncate w-full text-center">{c.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={remindDayBefore}
                onChange={(e) => setRemindDayBefore(e.target.checked)}
                className="h-4 w-4 accent-rose-500 rounded"
              />
              🔔 Recordarme el día anterior (notificación)
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={yearly}
                onChange={(e) => setYearly(e.target.checked)}
                className="h-4 w-4 accent-rose-500 rounded"
              />
              Repetir cada año (cumpleaños / aniversario)
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-rose-500 py-2.5 text-sm font-black text-white shadow-md shadow-rose-500/25 hover:bg-rose-600 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Guardar compromiso en esta casilla
          </button>
        </form>
      </div>
    </div>
  );
};
