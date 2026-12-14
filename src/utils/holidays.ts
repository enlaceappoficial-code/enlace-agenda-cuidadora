import { Holiday } from '../types';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function fmtDate(year: number, month1: number, day: number): string {
  return `${year}-${pad(month1)}-${pad(day)}`;
}

function addDays(base: Date, days: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
}

function toISODate(d: Date): string {
  return fmtDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function moveChileMondayLaw(year: number, month1: number, day: number): string {
  const d = new Date(year, month1 - 1, day);
  const dow = d.getDay();
  if (dow === 2) return toISODate(addDays(d, -1));
  if (dow === 3) return toISODate(addDays(d, -2));
  if (dow === 4) return toISODate(addDays(d, -3));
  if (dow === 5) return toISODate(addDays(d, 3));
  return toISODate(d);
}

function moveChileOct31(year: number): string {
  const d = new Date(year, 9, 31);
  const dow = d.getDay();
  if (dow === 2) return toISODate(addDays(d, -4));
  if (dow === 3) return toISODate(addDays(d, 2));
  return toISODate(d);
}

export function getChileHolidaysForYears(years: number[]): Map<string, Holiday> {
  const map = new Map<string, Holiday>();
  for (const year of Array.from(new Set(years))) {
    const easter = getEasterSunday(year);
    const list: Holiday[] = [
      { date: fmtDate(year, 1, 1), name: 'Año Nuevo', isMajor: true, irrenunciable: true },
      { date: toISODate(addDays(easter, -2)), name: 'Viernes Santo', isMajor: true },
      { date: toISODate(addDays(easter, -1)), name: 'Sábado Santo', isMajor: true },
      { date: fmtDate(year, 5, 1), name: 'Día del Trabajo', isMajor: true, irrenunciable: true },
      { date: fmtDate(year, 5, 21), name: 'Glorias Navales', isMajor: false },
      {
        date: fmtDate(year, 6, year % 4 === 0 || year % 4 === 1 ? 20 : 21),
        name: 'Pueblos Indígenas',
        isMajor: false,
      },
      { date: moveChileMondayLaw(year, 6, 29), name: 'San Pedro y San Pablo', isMajor: false },
      { date: fmtDate(year, 7, 16), name: 'Virgen del Carmen', isMajor: false },
      { date: fmtDate(year, 8, 15), name: 'Asunción de la Virgen', isMajor: false },
      { date: fmtDate(year, 9, 18), name: 'Fiestas Patrias', isMajor: true, irrenunciable: true },
      { date: fmtDate(year, 9, 19), name: 'Glorias del Ejército', isMajor: true, irrenunciable: true },
      { date: moveChileMondayLaw(year, 10, 12), name: 'Encuentro de Dos Mundos', isMajor: false },
      { date: moveChileOct31(year), name: 'Iglesias Evangélicas', isMajor: false },
      { date: fmtDate(year, 11, 1), name: 'Todos los Santos', isMajor: false },
      { date: fmtDate(year, 12, 8), name: 'Inmaculada Concepción', isMajor: false },
      { date: fmtDate(year, 12, 25), name: 'Navidad', isMajor: true, irrenunciable: true },
    ];

    const sep18Dow = new Date(year, 8, 18).getDay();
    const sep19Dow = new Date(year, 8, 19).getDay();
    if (sep18Dow === 2 || sep18Dow === 6) {
      list.push({ date: fmtDate(year, 9, 17), name: 'Feriado Fiestas Patrias', isMajor: true });
    }
    if (sep19Dow === 4) {
      list.push({ date: fmtDate(year, 9, 20), name: 'Feriado Fiestas Patrias', isMajor: true });
    }

    for (const h of list) {
      map.set(h.date, h);
    }
  }
  return map;
}
