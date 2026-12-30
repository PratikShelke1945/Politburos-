import { useCallback, useEffect, useState } from 'react';
import { EventCard } from '../components/EventCard';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { TypeFilterBar, type EventFilterValue } from '../components/TypeFilterBar';
import { useAuth } from '../context/AuthContext';
import { communityService } from '../services/communityService';
import type { EventDetails } from '../types';
import { EVENT_TYPE_META } from '../utils/eventDisplay';

export function EventsPage() {
  const { currentUser } = useAuth();
  const [filterType, setFilterType] = useState<EventFilterValue>('all');
  const [events, setEvents] = useState<EventDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const data = await communityService.getUpcomingEvents(currentUser.id, filterType);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load upcoming events.');
    } finally {
      setLoading(false);
    }
  }, [currentUser, filterType]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-stone-900">
          Upcoming Meetups
        </h1>
        <p className="mt-0.5 text-sm text-stone-600">
          Browse chess nights, book circles, discussions, and debates.
        </p>
      </div>

      <TypeFilterBar value={filterType} onChange={setFilterType} />

      {loading ? (
        <LoadingState message="Fetching upcoming events…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadEvents()} />
      ) : events.length === 0 ? (
        <EmptyState
          title={
            filterType === 'all'
              ? 'No upcoming events yet'
              : `No upcoming ${EVENT_TYPE_META[filterType].label.toLowerCase()} events`
          }
          description={
            filterType === 'all'
              ? 'Check back soon—hosts add new club sessions regularly.'
              : 'Try another category or view all upcoming meetups.'
          }
          action={
            filterType !== 'all' ? (
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-800"
              >
                Show all events
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
