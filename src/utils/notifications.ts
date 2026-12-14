import { ComputedPlannerDay, PlannerConfig, PlannerEvent } from '../types';
import {
  buildEventsByDateMap,
  diffCalendarDays,
  formatReadableDate,
  getTodayISO,
  parseLocalDate,
  SHIFT_META,
} from './plannerEngine';

export interface ActiveReminder {
  key: string;
  whenType: 'tomorrow' | 'today';
  eventDateStr: string;
  event: PlannerEvent;
  shiftLabelOnThatDay: string;
}

/**
 * Encuentra todos los compromisos de MAÑANA (recordatorio el día anterior) y de HOY
 */
export function getUpcomingCommitmentReminders(
  events: PlannerEvent[],
  allComputedDays: ComputedPlannerDay[]
): ActiveReminder[] {
  const todayStr = getTodayISO();
  const today = parseLocalDate(todayStr);
  const yr = today.getFullYear();
  const expanded = buildEventsByDateMap(events, [yr, yr + 1]);
  const dayLookup = new Map(allComputedDays.map((d) => [d.dateStr, d]));

  const list: ActiveReminder[] = [];

  for (const [dateStr, dayEvents] of expanded.entries()) {
    const diff = diffCalendarDays(parseLocalDate(dateStr), today);
    if (diff !== 1 && diff !== 0) continue;

    const dayObj = dayLookup.get(dateStr);
    const shiftMeta = dayObj ? SHIFT_META[dayObj.shift] : null;
    const shiftLabel = shiftMeta
      ? `${shiftMeta.emoji} ${shiftMeta.shortLabel}`
      : '';

    for (const ev of dayEvents) {
      if (diff === 1 && !ev.remindDayBefore) continue;
      list.push({
        key: `${ev.id}-${dateStr}-${diff === 1 ? 'prev' : 'today'}`,
        whenType: diff === 1 ? 'tomorrow' : 'today',
        eventDateStr: dateStr,
        event: ev,
        shiftLabelOnThatDay: shiftLabel,
      });
    }
  }

  return list.sort((a, b) => {
    if (a.whenType !== b.whenType) return a.whenType === 'today' ? -1 : 1;
    return (a.event.time || '99:99').localeCompare(b.event.time || '99:99');
  });
}

export async function triggerBrowserNotification(
  title: string,
  body: string,
  tag = 'miplanner-reminder'
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const opts: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    tag,
    renotify: true,
  };

  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg) {
      await reg.showNotification(title, opts);
      return true;
    }
  } catch {
    // Fallback
  }

  try {
    new Notification(title, opts);
    return true;
  } catch {
    return false;
  }
}

/**
 * Descarga archivo .ICS con alarma automática EL DÍA ANTERIOR para el calendario nativo del celular
 */
export function exportCommitmentsToPhoneCalendarICS(
  events: PlannerEvent[],
  allComputedDays: ComputedPlannerDay[],
  config: PlannerConfig
): void {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const dayLookup = new Map(allComputedDays.map((d) => [d.dateStr, d]));
  const vevents: string[] = [];

  for (const ev of events) {
    const dtClean = ev.date.replace(/-/g, '');
    const dayObj = dayLookup.get(ev.date);
    const shiftNote = dayObj
      ? `Turno ese día: ${SHIFT_META[dayObj.shift].emoji} ${SHIFT_META[dayObj.shift].label} (${dayObj.legalLabel})`
      : '';
    const desc = [shiftNote, ev.notes].filter(Boolean).join(' — ');

    let dtStartLine = `DTSTART;VALUE=DATE:${dtClean}`;
    if (ev.time && /^\d{2}:\d{2}$/.test(ev.time)) {
      const hhmm = ev.time.replace(':', '');
      dtStartLine = `DTSTART:${dtClean}T${hhmm}00`;
    }

    // Alarma el día anterior (-P1D) tal como pidió la clienta
    const alarmLines = ev.remindDayBefore
      ? [
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          `DESCRIPTION:Recordatorio para mañana: ${ev.title} (${formatReadableDate(ev.date)})`,
          'TRIGGER:-P1D',
          'END:VALARM',
        ]
      : [];

    vevents.push(
      [
        'BEGIN:VEVENT',
        `UID:miplanner-${ev.id}@redenlace.cl`,
        `DTSTAMP:${stamp}`,
        dtStartLine,
        ...(ev.yearly ? ['RRULE:FREQ=YEARLY'] : []),
        `SUMMARY:${ev.time ? `[${ev.time}] ` : ''}${ev.title}`,
        `DESCRIPTION:${desc}`,
        ...alarmLines,
        'END:VEVENT',
      ].join('\r\n')
    );
  }

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${config.ownerName || 'Mi Planner'} - ENLACE//ES`,
    'CALSCALE:GREGORIAN',
    ...vevents,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mis-compromisos-recordatorios.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
