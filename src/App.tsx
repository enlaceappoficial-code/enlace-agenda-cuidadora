import React, { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, Share2, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { CycleConfigurator } from './components/CycleConfigurator';
import { DayModal } from './components/DayModal';
import { InstallBanner, usePwaInstall } from './components/InstallBanner';
import { PlannerCalendar } from './components/PlannerCalendar';
import { ReminderBar } from './components/ReminderBar';
import { ComputedPlannerDay, PlannerConfig, PlannerEvent, ShiftKind } from './types';
import {
  getUpcomingCommitmentReminders,
  triggerBrowserNotification,
} from './utils/notifications';
import {
  formatISODate,
  generatePlannerMonths,
  getTodayISO,
} from './utils/plannerEngine';

const STORAGE_CONFIG = 'miplanner_cuidadora_config_v1';
const STORAGE_EVENTS = 'miplanner_cuidadora_events_v1';
const STORAGE_MANUAL = 'miplanner_cuidadora_manual_v1';

function loadInitialConfig(): PlannerConfig {
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG);
    if (raw) {
      const p = JSON.parse(raw) as Partial<PlannerConfig>;
      return {
        ownerName: p.ownerName ?? 'Mi Planner de Turnos y Compromisos',
        presetId: p.presetId ?? 'cuidadora_6',
        customSequence: p.customSequence ?? [
          'dia',
          'dia',
          'noche',
          'noche',
          'saliente',
          'libre',
        ],
        referenceDate: p.referenceDate ?? getTodayISO(),
        referenceStepIndex: p.referenceStepIndex ?? 0,
        horizonMonths: p.horizonMonths ?? 1,
        reminderHour: p.reminderHour ?? 20,
        notificationsEnabled: p.notificationsEnabled ?? false,
      };
    }
  } catch {
    // Fallback
  }
  return {
    ownerName: 'Mi Planner de Turnos y Compromisos',
    presetId: 'cuidadora_6',
    customSequence: ['dia', 'dia', 'noche', 'noche', 'saliente', 'libre'],
    referenceDate: getTodayISO(),
    referenceStepIndex: 0,
    horizonMonths: 1,
    reminderHour: 20,
    notificationsEnabled: false,
  };
}

function loadInitialEvents(): PlannerEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_EVENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback
  }

  // En el primer uso, dejamos 2 compromisos de ejemplo de distinto color en el día de mañana
  // para mostrar en vivo las 4 franjas de la casilla y el recordatorio del día anterior.
  const now = new Date();
  const tomorrow = formatISODate(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  );
  return [
    {
      id: 'ejemplo-1',
      date: tomorrow,
      time: '10:30',
      title: '🩺 Control médico',
      color: 'rose',
      remindDayBefore: true,
      yearly: false,
    },
    {
      id: 'ejemplo-2',
      date: tomorrow,
      time: '16:30',
      title: '💊 Retirar medicamentos',
      color: 'emerald',
      remindDayBefore: true,
      yearly: false,
    },
  ];
}

function loadManualShifts(): Record<string, ShiftKind> {
  try {
    const raw = localStorage.getItem(STORAGE_MANUAL);
    if (raw) return JSON.parse(raw) as Record<string, ShiftKind>;
  } catch {
    // Fallback
  }
  return {};
}

export const App: React.FC = () => {
  const [config, setConfig] = useState<PlannerConfig>(loadInitialConfig);
  const [events, setEvents] = useState<PlannerEvent[]>(loadInitialEvents);
  const [manualShifts, setManualShifts] = useState<Record<string, ShiftKind>>(loadManualShifts);
  const [viewMonthYear, setViewMonthYear] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const { installed, triggerInstall, showGuide, setShowGuide } = usePwaInstall();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONFIG, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EVENTS, JSON.stringify(events));
    } catch {
      // ignore
    }
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MANUAL, JSON.stringify(manualShifts));
    } catch {
      // ignore
    }
  }, [manualShifts]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const months = useMemo(
    () => generatePlannerMonths(config, events, manualShifts, viewMonthYear),
    [config, events, manualShifts, viewMonthYear]
  );

  // Asegurar que tengamos días de este mes y el siguiente para evaluar recordatorios de mañana
  const reminderDaysPool = useMemo(() => {
    const now = new Date();
    const nearMonths = generatePlannerMonths(config, events, manualShifts, {
      year: now.getFullYear(),
      month: now.getMonth(),
    });
    return nearMonths
      .flatMap((m) => m.weeks.flat())
      .filter((d): d is ComputedPlannerDay => d !== null);
  }, [config, events, manualShifts]);

  const reminders = useMemo(
    () => getUpcomingCommitmentReminders(events, reminderDaysPool),
    [events, reminderDaysPool]
  );

  // Disparo automático de notificaciones de compromisos del día siguiente
  useEffect(() => {
    if (!config.notificationsEnabled) return;
    const check = () => {
      for (const r of reminders) {
        const storageKey = 'miplanner_notif_sent_' + r.key;
        if (localStorage.getItem(storageKey)) continue;
        localStorage.setItem(storageKey, '1');
        const prefix = r.whenType === 'tomorrow' ? '🔔 Mañana:' : '📌 Hoy:';
        const timeTxt = r.event.time ? ` a las ${r.event.time}` : '';
        void triggerBrowserNotification(
          `${prefix} ${r.event.title}${timeTxt}`,
          `Tu turno ese día: ${r.shiftLabelOnThatDay}`,
          r.key
        );
      }
    };
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [reminders, config.notificationsEnabled]);

  const allDisplayedDays = useMemo(
    () =>
      months
        .flatMap((m) => m.weeks.flat())
        .filter((d): d is ComputedPlannerDay => d !== null),
    [months]
  );

  const selectedDayObj = useMemo(() => {
    if (!selectedDateStr) return null;
    return (
      allDisplayedDays.find((d) => d.dateStr === selectedDateStr) ??
      reminderDaysPool.find((d) => d.dateStr === selectedDateStr) ??
      null
    );
  }, [selectedDateStr, allDisplayedDays, reminderDaysPool]);

  const handleShareWhatsApp = () => {
    const lines: string[] = [
      '🌸 *Mi Planner Personal — Turnos y Compromisos*',
      'Organiza tus turnos (Día, Noche, Saliente, Libre), agenda varios compromisos por color en cada día y recibe recordatorios el día anterior.',
      '',
      '📲 Pruébala e instálala aquí: https://planner.redenlace.cl',
      '🌐 Desarrollado a medida por *ENLACE · Soluciones Digitales*: https://redenlace.cl',
    ];
    window.open(
      'https://wa.me/?text=' + encodeURIComponent(lines.join('\n')),
      '_blank',
      'noopener'
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fff5f7] via-[#fdfbf7] to-[#f5f3ff] text-slate-800">
      {/* Cabecera Pastel Planner */}
      <header className="border-b border-rose-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/icon-192.png"
              alt="Mi Planner"
              className="h-11 w-11 shrink-0 rounded-2xl shadow-xs ring-1 ring-rose-200"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-800">
                  Mi Planner de Turnos y Compromisos
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-700">
                  <Sparkles className="h-2.5 w-2.5" /> Personalizado
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Agenda visual de cuidados, múltiples eventos por color y aviso el día anterior
              </p>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {!installed && (
              <button
                type="button"
                onClick={triggerInstall}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs shadow-rose-300 hover:bg-rose-600 transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Instalar App
              </button>
            )}

            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-600 transition cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              Compartir
            </button>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
              }`}
            >
              {isOnline ? (
                <>
                  <Wifi className="h-3 w-3" /> Guardado en tu teléfono
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" /> Modo sin internet
                </>
              )}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-3 py-6 sm:px-6">
        {/* 1. Configuración de secuencia de turnos (Día, Día, Noche, Noche, Saliente, Libre) */}
        <CycleConfigurator config={config} onChange={setConfig} />

        {/* 2. Centro de Recordatorios del Día Anterior */}
        <ReminderBar
          reminders={reminders}
          events={events}
          allDays={allDisplayedDays}
          config={config}
          onChangeConfig={setConfig}
          onSelectDate={(dt) => setSelectedDateStr(dt)}
        />

        {/* 3. Calendario Planner con casillas de 4 franjas (Turno / Eventos por color / Feriado-Hábil) */}
        <PlannerCalendar
          months={months}
          onPrevMonth={() =>
            setViewMonthYear((prev) => {
              const d = new Date(prev.year, prev.month - 1, 1);
              return { year: d.getFullYear(), month: d.getMonth() };
            })
          }
          onNextMonth={() =>
            setViewMonthYear((prev) => {
              const d = new Date(prev.year, prev.month + 1, 1);
              return { year: d.getFullYear(), month: d.getMonth() };
            })
          }
          onResetToday={() => {
            const now = new Date();
            setViewMonthYear({ year: now.getFullYear(), month: now.getMonth() });
          }}
          onSelectDay={(day) => setSelectedDateStr(day.dateStr)}
        />
      </main>

      {/* Modal al tocar cualquier casilla */}
      {selectedDayObj && (
        <DayModal
          day={selectedDayObj}
          onClose={() => setSelectedDateStr(null)}
          onAddEvent={(ev) => setEvents((prev) => [...prev, ev])}
          onDeleteEvent={(id) =>
            setEvents((prev) => prev.filter((e) => e.id !== id))
          }
          onSetManualShift={(dateStr, kind) =>
            setManualShifts((prev) => {
              const copy = { ...prev };
              if (kind === null) delete copy[dateStr];
              else copy[dateStr] = kind;
              return copy;
            })
          }
        />
      )}

      {/* Firma oficial Red-Enlace Soluciones Digitales */}
      <footer className="no-print mt-12 border-t border-rose-200/80 bg-white/90 px-4 py-8 pb-32 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 md:flex-row">
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <a
              href="https://redenlace.cl/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5"
              title="Visitar Plataforma ENLACE"
            >
              <img
                src="/red-enlace-logo.png"
                alt="ENLACE"
                className="h-9 w-9 object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <div className="text-left">
                <div className="text-base font-black tracking-wider leading-none">
                  <span className="text-sky-600">ENLA</span>
                  <span className="text-orange-500">CE</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  Aplicaciones Personalizadas &amp; Soluciones Digitales
                </span>
              </div>
            </a>

            <a
              href="https://redenlace.cl/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 sm:ml-2"
            >
              Conocer Red ENLACE
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex flex-col items-center gap-1 md:items-end">
            <a
              href="https://redenlace.cl/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900"
              title="Visitar Red-Enlace Soluciones Digitales"
            >
              <img
                src="/red-enlace-logo.png"
                alt="Logo Red-Enlace"
                width={20}
                height={20}
                className="h-4 w-auto opacity-80 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
              />
              <span>Desarrollado por Red-Enlace Soluciones Digitales</span>
            </a>
            <p className="text-[11px] text-slate-400">
              © {new Date().getFullYear()} Mi Planner Personal PWA · Funciona sin conexión a internet.
            </p>
          </div>
        </div>
      </footer>

      <InstallBanner
        installed={installed}
        onInstall={triggerInstall}
        showGuide={showGuide}
        onCloseGuide={() => setShowGuide(false)}
      />
    </div>
  );
};

export default App;
