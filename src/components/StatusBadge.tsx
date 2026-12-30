import type { EventDetails, EventType } from '../types';
import { EVENT_TYPE_META } from '../utils/eventDisplay';

export function EventTypeBadge({ type }: { type: EventType }) {
  const meta = EVENT_TYPE_META[type];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}

export function EventStatusBadges({ event }: { event: EventDetails }) {
  if (event.status === 'CANCELLED') {
    return (
      <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
        Cancelled
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {event.hasUserRsvped ? (
        <span className="inline-flex items-center rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-semibold text-white">
          Going
        </span>
      ) : null}

      {event.isFull ? (
        <span className="inline-flex items-center rounded-full bg-stone-200 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
          Full
        </span>
      ) : (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            event.seatsLeft <= 2
              ? 'bg-amber-100 text-amber-900'
              : 'bg-stone-100 text-stone-700'
          }`}
        >
          {event.seatsLeft} {event.seatsLeft === 1 ? 'seat' : 'seats'} left
        </span>
      )}
    </div>
  );
}
