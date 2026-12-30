import { Calendar, ChevronRight, MapPin, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { EventDetails } from '../types';
import { formatEventDate, formatEventTime } from '../utils/eventDisplay';
import { EventStatusBadges, EventTypeBadge } from './StatusBadge';

export function EventCard({ event }: { event: EventDetails }) {
  const isCancelled = event.status === 'CANCELLED';

  return (
    <Link
      to={`/events/${event.id}`}
      className={`block rounded-2xl border bg-white p-4 shadow-2xs transition hover:border-stone-300 hover:shadow-sm active:scale-[0.995] ${
        isCancelled ? 'border-rose-200/80 opacity-85' : 'border-stone-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <EventTypeBadge type={event.type} />
        <EventStatusBadges event={event} />
      </div>

      <h2 className="mt-3 text-base font-bold leading-snug text-stone-900">
        {event.title}
      </h2>

      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
        {event.description}
      </p>

      <div className="mt-3 space-y-1.5 text-xs text-stone-600">
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-stone-400" />
          <span>
            {formatEventDate(event.date)} · {formatEventTime(event.time)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" />
          <span className="truncate">{event.venue}</span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-stone-500">
            <UserCheck className="h-3.5 w-3.5 shrink-0 text-stone-400" />
            <span>
              Hosted by <span className="font-medium text-stone-700">{event.hostName}</span>
            </span>
          </div>

          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-stone-800">
            Event details
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
