import type { EventType } from '../types';
import { EVENT_TYPE_OPTIONS } from '../utils/eventDisplay';

export type EventFilterValue = EventType | 'all';

const FILTER_OPTIONS: { value: EventFilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  ...EVENT_TYPE_OPTIONS,
];

export function TypeFilterBar({
  value,
  onChange,
}: {
  value: EventFilterValue;
  onChange: (next: EventFilterValue) => void;
}) {
  return (
    <div
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
      role="group"
      aria-label="Filter events by type"
    >
      {FILTER_OPTIONS.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              active
                ? 'bg-stone-900 text-white shadow-2xs'
                : 'border border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
