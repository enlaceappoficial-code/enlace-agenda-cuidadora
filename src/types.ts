export type ShiftKind = 'dia' | 'noche' | 'saliente' | 'libre' | 'reemplazo' | 'sin_turno';

export type CyclePresetId =
  | 'cuidadora_6'
  | 'cuarto_turno'
  | 'diurno_5x2'
  | '7x7_cuidado'
  | 'personalizado';

export type EventColorKey =
  | 'rose'
  | 'violet'
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'fuchsia'
  | 'teal'
  | 'indigo';

export interface PlannerEvent {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM opcional ("" si es todo el día)
  title: string;
  color: EventColorKey;
  remindDayBefore: boolean; // Recordatorio el día anterior
  yearly: boolean; // Repetir cada año (ej. cumpleaños)
  notes?: string;
}

export interface PlannerConfig {
  ownerName: string; // Ej: "Agenda de Cuidado"
  presetId: CyclePresetId;
  customSequence: ShiftKind[];
  referenceDate: string; // YYYY-MM-DD (ej. Hoy)
  referenceStepIndex: number; // En cuál paso del ciclo va en esa fecha (0..N-1)
  horizonMonths: 1 | 3 | 6 | 12;
  reminderHour: number; // Hora sugerida de aviso el día anterior (ej: 20 = 20:00 hrs o 9 = 09:00 hrs)
  notificationsEnabled: boolean;
}

export interface Holiday {
  date: string;
  name: string;
  isMajor: boolean;
  irrenunciable?: boolean;
}

export type DayLegalType = 'feriado' | 'fin_de_semana' | 'habil';

export interface ComputedPlannerDay {
  dateStr: string;
  date: Date;
  dayOfMonth: number;
  dayOfWeek: number; // 0=Lun .. 6=Dom
  isToday: boolean;
  shift: ShiftKind;
  shiftStepLabel: string; // Ej: "1er Día", "2da Noche", "Día Saliente", "Día Libre"
  isManualOverride: boolean;
  legalType: DayLegalType;
  legalLabel: string; // Ej: "⭐ Feriado: Navidad", "Día hábil", "Fin de semana"
  holiday?: Holiday;
  events: PlannerEvent[];
}

export interface PlannerMonth {
  year: number;
  month: number; // 0..11
  monthName: string;
  weeks: (ComputedPlannerDay | null)[][];
  counts: {
    dia: number;
    noche: number;
    saliente: number;
    libre: number;
    reemplazo: number;
    events: number;
    holidays: number;
  };
}
