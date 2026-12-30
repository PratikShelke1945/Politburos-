import type { EventType } from '../types';

export const EVENT_TYPE_OPTIONS: { value: EventType; label: string }[] = [
  { value: 'chess', label: 'Chess' },
  { value: 'books', label: 'Books' },
  { value: 'discussion', label: 'Discussion' },
  { value: 'debate', label: 'Debate' },
];

export const EVENT_TYPE_META: Record<
  EventType,
  { label: string; badgeClass: string; dotClass: string }
> = {
  chess: {
    label: 'Chess',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-200',
    dotClass: 'bg-slate-700',
  },
  books: {
    label: 'Books',
    badgeClass: 'bg-amber-100/80 text-amber-900 border-amber-200',
    dotClass: 'bg-amber-700',
  },
  discussion: {
    label: 'Discussion',
    badgeClass: 'bg-emerald-100/80 text-emerald-900 border-emerald-200',
    dotClass: 'bg-emerald-700',
  },
  debate: {
    label: 'Debate',
    badgeClass: 'bg-indigo-100/80 text-indigo-900 border-indigo-200',
    dotClass: 'bg-indigo-700',
  },
};

export function formatEventDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatEventTime(timeStr: string): string {
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return timeStr;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}
