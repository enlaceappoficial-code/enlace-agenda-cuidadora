import React, { useState } from 'react';
import { Bell, BellRing, CalendarPlus, Check, Clock } from 'lucide-react';
import { ComputedPlannerDay, PlannerConfig, PlannerEvent } from '../types';
import {
  ActiveReminder,
  exportCommitmentsToPhoneCalendarICS,
  triggerBrowserNotification,
} from '../utils/notifications';
import { formatReadableDate, getColorMeta } from '../utils/plannerEngine';

interface Props {
  reminders: ActiveReminder[];
  events: PlannerEvent[];
  allDays: ComputedPlannerDay[];
  config: PlannerConfig;
  onChangeConfig: (next: PlannerConfig) => void;
  onSelectDate: (dateStr: string) => void;
}

export const ReminderBar: React.FC<Props> = ({
  reminders,
  events,
  allDays,
  config,
  onChangeConfig,
  onSelectDate,
}) => {
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );
  const [testing, setTesting] = useState(false);

  const activateNotifications = async () => {
    if (!('Notification' in window)) return;
    const res = await Notification.requestPermission();
    setPerm(res);
    if (res === 'granted') {
      onChangeConfig({ ...config, notificationsEnabled: true });
      await triggerBrowserNotification(
        '🔔 Recordatorios activados',
        'Te avisaremos el día anterior de cada compromiso agendado.'
      );
    }
  };

  const sendTest = async () => {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') {
      const res = await Notification.requestPermission();
      setPerm(res);
      if (res !== 'granted') return;
      onChangeConfig({ ...config, notificationsEnabled: true });
    }
    setTesting(true);
    setTimeout(() => {
      void triggerBrowserNotification(
        '🌸 Recordatorio de Mi Planner',
        '¡Así te avisaremos el día anterior a tus compromisos! (Ej: Mañana Control médico 10:30)',
        'miplanner-test'
      );
      setTesting(false);
    }, 3500);
  };

  return (
    <section className="no-print rounded-3xl border border-violet-200/90 bg-gradient-to-r from-violet-50/90 via-rose-50/80 to-amber-50/80 p-4 sm:p-5 shadow-sm space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-xs ring-1 ring-violet-200">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-800">
              Recordatorios de Compromisos (Aviso el Día Anterior)
            </h3>
            <p className="text-xs text-slate-600">
              {reminders.length > 0
                ? `Tienes ${reminders.length} recordatorio(s) activo(s) para hoy y mañana`
                : 'Cuando tengas un compromiso mañana u hoy, aparecerá destacado aquí y te notificará.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {perm !== 'unsupported' && perm !== 'granted' && (
            <button
              type="button"
              onClick={activateNotifications}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-violet-500 transition cursor-pointer"
            >
              <Bell className="h-3.5 w-3.5" />
              Activar notificaciones
            </button>
          )}

          {perm !== 'unsupported' && (
            <button
              type="button"
              onClick={sendTest}
              disabled={testing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300 bg-white px-3 py-2 text-xs font-bold text-violet-700 hover:bg-violet-50 transition cursor-pointer disabled:opacity-60"
            >
              {testing ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Enviando en 3 seg...
                </>
              ) : (
                <>
                  <BellRing className="h-3.5 w-3.5" /> Probar aviso en celular
                </>
              )}
            </button>
          )}

          {events.length > 0 && (
            <button
              type="button"
              onClick={() => exportCommitmentsToPhoneCalendarICS(events, allDays, config)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 transition cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              Guardar alarmas en teléfono ({events.length})
            </button>
          )}
        </div>
      </div>

      {reminders.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
          {reminders.map((r) => {
            const colorMeta = getColorMeta(r.event.color);
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => onSelectDate(r.eventDateStr)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white bg-white/95 p-3 text-left shadow-xs hover:border-rose-300 transition cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        r.whenType === 'tomorrow'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                      }`}
                    >
                      {r.whenType === 'tomorrow' ? '🔔 MAÑANA' : '📌 HOY'}
                    </span>
                    {r.event.time && (
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-slate-600">
                        <Clock className="h-3 w-3" /> {r.event.time}
                      </span>
                    )}
                    <span
                      className={`rounded-md border px-2 py-0.5 text-xs font-bold ${colorMeta.chipClass}`}
                    >
                      {r.event.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {formatReadableDate(r.eventDateStr)} · Ese día te toca:{' '}
                    <strong className="text-slate-700">{r.shiftLabelOnThatDay}</strong>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
