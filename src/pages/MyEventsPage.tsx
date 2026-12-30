import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAuth } from '../context/AuthContext';
import { communityService } from '../services/communityService';
import type { EventDetails } from '../types';

export function MyEventsPage() {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState<EventDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadMyEvents = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const data = await communityService.getMyEvents(currentUser.id);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your events.');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadMyEvents();
  }, [loadMyEvents]);

  async function handleQuickCancel(eventId: string) {
    if (!currentUser) return;
    setCancellingId(eventId);
    setActionError(null);
    try {
      await communityService.cancelRsvp(eventId, currentUser.id);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not cancel RSVP.');
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-stone-900">
            RSVPed Events
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            Meetups reserved by {currentUser?.name}.
          </p>
        </div>

        {!loading && !error ? (
          <span className="shrink-0 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-stone-700">
            {events.length} {events.length === 1 ? 'RSVP' : 'RSVPs'}
          </span>
        ) : null}
      </div>

      {actionError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
        >
          {actionError}
        </div>
      ) : null}

      {loading ? (
        <LoadingState message="Loading your RSVPed events…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadMyEvents()} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck2 className="h-6 w-6" />}
          title="No RSVPed events yet"
          description="You haven’t reserved a seat for any upcoming meetups yet."
          action={
            <Link
              to="/events"
              className="inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800"
            >
              Browse Upcoming Events
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {events.map((event) => (
            <div key={event.id} className="space-y-1.5">
              <EventCard event={event} />
              <div className="flex items-center justify-end gap-2 px-1">
                <Link
                  to={`/events/${event.id}`}
                  className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
                >
                  Open Event Details
                </Link>
                <button
                  type="button"
                  disabled={cancellingId === event.id}
                  onClick={() => void handleQuickCancel(event.id)}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:opacity-60"
                >
                  {cancellingId === event.id ? 'Cancelling…' : 'Cancel RSVP'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
