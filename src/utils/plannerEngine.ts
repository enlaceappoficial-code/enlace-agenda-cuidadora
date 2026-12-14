import {
  ComputedPlannerDay,
  CyclePresetId,
  EventColorKey,
  PlannerConfig,
  PlannerEvent,
  PlannerMonth,
  ShiftKind,
} from '../types';
import { getChileHolidaysForYears } from './holidays';

export const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const WEEKDAY_NAMES = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

export const WEEKDAY_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export interface ShiftVisualMeta {
  kind: ShiftKind;
  label: string;
  shortLabel: string;
  emoji: string;
  stripClass: string;
  pillClass: string;
}

export const SHIFT_META: Record<ShiftKind, ShiftVisualMeta> = {
  dia: {
    kind: 'dia',
    label: 'Turno Día',
    shortLabel: 'Turno Día',
    emoji: '☀️',
    stripClass: 'bg-amber-100/95 text-amber-900 border-amber-300',
    pillClass: 'bg-amber-200/80 text-amber-950 border-amber-400',
  },
  noche: {
    kind: 'noche',
    label: 'Turno Noche',
    shortLabel: 'Turno Noche',
    emoji: '🌙',
    stripClass: 'bg-indigo-100/95 text-indigo-900 border-indigo-300',
    pillClass: 'bg-indigo-200/80 text-indigo-950 border-indigo-400',
  },
  saliente: {
    kind: 'saliente',
    label: 'Día Saliente',
    shortLabel: 'Saliente',
    emoji: '🌅',
    stripClass: 'bg-orange-100/95 text-orange-900 border-orange-300',
    pillClass: 'bg-orange-200/80 text-orange-950 border-orange-400',
  },
  libre: {
    kind: 'libre',
    label: 'Día Libre',
    shortLabel: 'Día Libre',
    emoji: '🌿',
    stripClass: 'bg-emerald-100/95 text-emerald-900 border-emerald-300',
    pillClass: 'bg-emerald-200/80 text-emerald-950 border-emerald-400',
  },
  reemplazo: {
    kind: 'reemplazo',
    label: 'Reemplazo / Extra',
    shortLabel: 'Reemplazo',
    emoji: '💛',
    stripClass: 'bg-pink-100/95 text-pink-900 border-pink-300',
    pillClass: 'bg-pink-200/80 text-pink-950 border-pink-400',
  },
  sin_turno: {
    kind: 'sin_turno',
    label: 'Sin Turno',
    shortLabel: 'Sin turno',
    emoji: '⚪',
    stripClass: 'bg-slate-100 text-slate-500 border-slate-200',
    pillClass: 'bg-slate-200 text-slate-600 border-slate-300',
  },
};

export interface CyclePreset {
  id: CyclePresetId;
  name: string;
  subtitle: string;
  sequence: ShiftKind[];
  stepNames: string[];
}

export const CYCLE_PRESETS: CyclePreset[] = [
  {
    id: 'cuidadora_6',
    name: 'Ciclo Cuidadora (6 días)',
    subtitle: 'Día · Día · Noche · Noche · Saliente · Libre',
    sequence: ['dia', 'dia', 'noche', 'noche', 'saliente', 'libre'],
    stepNames: [
      '1er Día (☀️ Turno Día)',
      '2do Día (☀️ Turno Día)',
      '1ra Noche (🌙 Turno Noche)',
      '2da Noche (🌙 Turno Noche)',
      'Día Saliente (🌅 Saliente)',
      'Día Libre (🌿 Descanso)',
    ],
  },
  {
    id: 'cuarto_turno',
    name: 'Cuarto Turno (4 días)',
    subtitle: 'Día · Noche · Saliente · Libre',
    sequence: ['dia', 'noche', 'saliente', 'libre'],
    stepNames: [
      'Día Largo (☀️ Turno Día)',
      'Turno Noche (🌙 Noche)',
      'Día Saliente (🌅 Saliente)',
      'Día Libre (🌿 Descanso)',
    ],
  },
  {
    id: 'diurno_5x2',
    name: '5x2 Diurno',
    subtitle: '5 Días · 2 Libres',
    sequence: ['dia', 'dia', 'dia', 'dia', 'dia', 'libre', 'libre'],
    stepNames: [
      'Día 1 de Trabajo',
      'Día 2 de Trabajo',
      'Día 3 de Trabajo',
      'Día 4 de Trabajo',
      'Día 5 de Trabajo',
      'Día 1 Libre',
      'Día 2 Libre',
    ],
  },
  {
    id: '7x7_cuidado',
    name: '7x7 Residencial',
    subtitle: '7 Días Turno · 7 Días Libres',
    sequence: [
      'dia',
      'dia',
      'dia',
      'dia',
      'dia',
      'dia',
      'dia',
      'libre',
      'libre',
      'libre',
      'libre',
      'libre',
      'libre',
      'libre',
    ],
    stepNames: [
      ...Array.from({ length: 7 }, (_, i) => `Día ${i + 1} de Turno`),
      ...Array.from({ length: 7 }, (_, i) => `Día ${i + 1} Libre`),
    ],
  },
  {
    id: 'personalizado',
    name: 'Personalizado',
    subtitle: 'Arma tu propia secuencia',
    sequence: ['dia', 'dia', 'noche', 'noche', 'saliente', 'libre'],
    stepNames: [],
  },
];

export interface EventColorPalette {
  key: EventColorKey;
  name: string;
  suggestedUse: string;
  dotClass: string;
  chipClass: string;
  activeRingClass: string;
}

export const EVENT_COLORS: EventColorPalette[] = [
  {
    key: 'rose',
    name: 'Rosa Coral',
    suggestedUse: 'Médico / Control salud',
    dotClass: 'bg-rose-500',
    chipClass: 'bg-rose-100 text-rose-900 border-rose-300',
    activeRingClass: 'ring-2 ring-rose-500 ring-offset-1',
  },
  {
    key: 'violet',
    name: 'Lavanda',
    suggestedUse: 'Medicamentos / Recetas',
    dotClass: 'bg-violet-500',
    chipClass: 'bg-violet-100 text-violet-900 border-violet-300',
    activeRingClass: 'ring-2 ring-violet-500 ring-offset-1',
  },
  {
    key: 'sky',
    name: 'Celeste',
    suggestedUse: 'Trámite / Banco / Pago',
    dotClass: 'bg-sky-500',
    chipClass: 'bg-sky-100 text-sky-900 border-sky-300',
    activeRingClass: 'ring-2 ring-sky-500 ring-offset-1',
  },
  {
    key: 'emerald',
    name: 'Verde Menta',
    suggestedUse: 'Compras / Hogar',
    dotClass: 'bg-emerald-500',
    chipClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    activeRingClass: 'ring-2 ring-emerald-500 ring-offset-1',
  },
  {
    key: 'fuchsia',
    name: 'Orquídea',
    suggestedUse: 'Familia / Cumpleaños',
    dotClass: 'bg-fuchsia-500',
    chipClass: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300',
    activeRingClass: 'ring-2 ring-fuchsia-500 ring-offset-1',
  },
  {
    key: 'amber',
    name: 'Durazno',
    suggestedUse: 'Cuidado / Visita extra',
    dotClass: 'bg-amber-500',
    chipClass: 'bg-amber-100 text-amber-900 border-amber-300',
    activeRingClass: 'ring-2 ring-amber-500 ring-offset-1',
  },
  {
    key: 'teal',
    name: 'Aguamarina',
    suggestedUse: 'Descanso / Personal',
    dotClass: 'bg-teal-500',
    chipClass: 'bg-teal-100 text-teal-900 border-teal-300',
    activeRingClass: 'ring-2 ring-teal-500 ring-offset-1',
  },
  {
    key: 'indigo',
    name: 'Azul Suave',
    suggestedUse: 'Reunión / Otro',
    dotClass: 'bg-indigo-500',
    chipClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    activeRingClass: 'ring-2 ring-indigo-500 ring-offset-1',
  },
];

export const QUICK_COMMITMENT_SUGGESTIONS: {
  label: string;
  color: EventColorKey;
}[] = [
  { label: '🩺 Control médico', color: 'rose' },
  { label: '💊 Retirar medicamentos', color: 'violet' },
  { label: '🎂 Cumpleaños familiar', color: 'fuchsia' },
  { label: '🏦 Trámite / Pago', color: 'sky' },
  { label: '🛒 Compras / Insumos', color: 'emerald' },
  { label: '👵 Visita / Cuidado extra', color: 'amber' },
  { label: '🧘‍♀️ Tiempo personal', color: 'teal' },
];

export function getColorMeta(key: EventColorKey): EventColorPalette {
  return EVENT_COLORS.find((c) => c.key === key) ?? EVENT_COLORS[0];
}

export function formatISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayISO(): string {
  return formatISODate(new Date());
}

export function diffCalendarDays(target: Date, start: Date): number {
  const utcA = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  const utcB = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  return Math.round((utcA - utcB) / 86_400_000);
}

export function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dow = (dt.getDay() + 6) % 7;
  return `${WEEKDAY_NAMES[dow]} ${d} de ${MONTH_NAMES[m - 1]} ${y}`;
}

export function getActiveSequence(config: PlannerConfig): {
  sequence: ShiftKind[];
  stepNames: string[];
} {
  if (config.presetId === 'personalizado' && config.customSequence.length > 0) {
    return {
      sequence: config.customSequence,
      stepNames: config.customSequence.map(
        (s, idx) => `Paso ${idx + 1}: ${SHIFT_META[s].emoji} ${SHIFT_META[s].label}`
      ),
    };
  }
  const preset =
    CYCLE_PRESETS.find((p) => p.id === config.presetId) ?? CYCLE_PRESETS[0];
  return { sequence: preset.sequence, stepNames: preset.stepNames };
}

/**
 * Expande los compromisos guardados a las fechas visibles (incluyendo eventos anuales como cumpleaños)
 */
export function buildEventsByDateMap(
  events: PlannerEvent[],
  years: number[]
): Map<string, PlannerEvent[]> {
  const map = new Map<string, PlannerEvent[]>();
  const push = (dateKey: string, ev: PlannerEvent) => {
    const arr = map.get(dateKey) ?? [];
    arr.push(ev);
    arr.sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));
    map.set(dateKey, arr);
  };

  for (const ev of events) {
    if (!ev.yearly) {
      push(ev.date, ev);
    } else {
      const [, m, d] = ev.date.split('-').map(Number);
      for (const yr of years) {
        const test = new Date(yr, m - 1, d);
        const validDay = test.getMonth() === m - 1 ? d : 28;
        const key = `${yr}-${String(m).padStart(2, '0')}-${String(validDay).padStart(2, '0')}`;
        push(key, ev);
      }
    }
  }
  return map;
}

export function generatePlannerMonths(
  config: PlannerConfig,
  events: PlannerEvent[],
  manualShifts: Record<string, ShiftKind>,
  startMonthYear: { year: number; month: number }
): PlannerMonth[] {
  const { sequence, stepNames } = getActiveSequence(config);
  const seqLen = Math.max(1, sequence.length);
  const refDate = parseLocalDate(config.referenceDate);
  const refStep = Math.min(Math.max(0, config.referenceStepIndex || 0), seqLen - 1);
  const todayStr = getTodayISO();

  const yearsNeeded: number[] = [];
  for (let i = 0; i < config.horizonMonths; i++) {
    const d = new Date(startMonthYear.year, startMonthYear.month + i, 1);
    yearsNeeded.push(d.getFullYear());
  }
  const holidaysMap = getChileHolidaysForYears(yearsNeeded);
  const eventsMap = buildEventsByDateMap(events, yearsNeeded);

  const result: PlannerMonth[] = [];

  for (let i = 0; i < config.horizonMonths; i++) {
    const mDate = new Date(startMonthYear.year, startMonthYear.month + i, 1);
    const yr = mDate.getFullYear();
    const mo = mDate.getMonth();
    const daysInMonth = new Date(yr, mo + 1, 0).getDate();

    const weeks: (ComputedPlannerDay | null)[][] = [];
    let currentWeek: (ComputedPlannerDay | null)[] = new Array(7).fill(null);

    const counts = {
      dia: 0,
      noche: 0,
      saliente: 0,
      libre: 0,
      reemplazo: 0,
      events: 0,
      holidays: 0,
    };

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const date = new Date(yr, mo, dayNum);
      const dateStr = formatISODate(date);
      const dayOfWeek = (date.getDay() + 6) % 7; // 0=Lun..6=Dom

      const diff = diffCalendarDays(date, refDate);
      const stepIdx = (((diff + refStep) % seqLen) + seqLen) % seqLen;

      const manualOverride = manualShifts[dateStr];
      const shift: ShiftKind = manualOverride ?? sequence[stepIdx];
      const shiftStepLabel = manualOverride
        ? `${SHIFT_META[manualOverride].label} (ajustado)`
        : stepNames[stepIdx] ?? SHIFT_META[shift].label;

      const holiday = holidaysMap.get(dateStr);
      const isWeekend = dayOfWeek >= 5;
      const legalType = holiday
        ? 'feriado'
        : isWeekend
        ? 'fin_de_semana'
        : 'habil';
      const legalLabel = holiday
        ? `⭐ Feriado: ${holiday.name}${holiday.irrenunciable ? ' (Irren.)' : ''}`
        : isWeekend
        ? 'Fin de semana'
        : 'Día hábil';

      const dayEvents = eventsMap.get(dateStr) ?? [];

      if (shift === 'dia') counts.dia++;
      else if (shift === 'noche') counts.noche++;
      else if (shift === 'saliente') counts.saliente++;
      else if (shift === 'libre') counts.libre++;
      else if (shift === 'reemplazo') counts.reemplazo++;

      counts.events += dayEvents.length;
      if (holiday) counts.holidays++;

      const computed: ComputedPlannerDay = {
        dateStr,
        date,
        dayOfMonth: dayNum,
        dayOfWeek,
        isToday: dateStr === todayStr,
        shift,
        shiftStepLabel,
        isManualOverride: Boolean(manualOverride),
        legalType,
        legalLabel,
        holiday,
        events: dayEvents,
      };

      currentWeek[dayOfWeek] = computed;
      if (dayOfWeek === 6 || dayNum === daysInMonth) {
        weeks.push(currentWeek);
        currentWeek = new Array(7).fill(null);
      }
    }

    result.push({
      year: yr,
      month: mo,
      monthName: MONTH_NAMES[mo],
      weeks,
      counts,
    });
  }

  return result;
}
