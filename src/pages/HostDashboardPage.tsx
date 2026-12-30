import { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  Calendar,
  ChevronDown,
  ChevronUp,
  MapPin,
  Pencil,
  Plus,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { EventStatusBadges, EventTypeBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { communityService } from '../services/communityService';
import type { EventAttendee, EventDetails } from '../types';
import { formatEventDate, formatEventTime } from '../utils/eventDisplay';

export function HostDashboardPage() {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState<EventDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [openAttendeesId, setOpenAttendeesId] = useState<string | null>(null);
  const [attendeesByEvent, setAttendeesByEvent] = useState<
    Record<string, EventAttendee[]>
  >({});
  const [loadingAttendeesId, setLoadingAttendeesId] = useState<string | null>(null);

  const loadHostEvents = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const data = await communityService.getHostEvents(currentUser.id);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load host events.');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadHostEvents();
  }, [loadHostEvents]);

  async function handleToggleAttendees(eventId: string) {
    if (!currentUser) return;
    if (openAttendeesId === eventId) {
      setOpenAttendeesId(null);
      return;
    }

    setOpenAttendeesId(eventId);
    setLoadingAttendeesId(eventId);
    setActionError(null);
    try {
      const list = await communityService.getEventAttendees(eventId, currentUser.id);
      setAttendeesByEvent((prev) => ({ ...prev, [eventId]: list }));
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to load RSVPed attendees.'
      );
    } finally {
      setLoadingAttendeesId(null);
    }
  }

  async function handleCancelEvent(eventId: string) {
    if (!currentUser) return;
    setCancellingId(eventId);
    setActionError(null);
    try {
      const updated = await communityService.cancelEvent(eventId, currentUser.id);
      setEvents((prev) => prev.map((e) => (e.id === eventId ? updated : e)));
      setConfirmCancelId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not cancel event.');
    } finally {
      setCancellingId(null);
    }
  }

  const upcomingCount = events.filter((e) => e.status === 'UPCOMING').length;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-stone-900">
            Host Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            Create, edit, cancel meetups and see who has RSVPed.
          </p>
        </div>

        <Link
          to="/host/events/new"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-amber-800 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          New Event
        </Link>
      </div>

      {!loading && !error ? (
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
            <div className="text-lg font-bold text-stone-900">{upcomingCount}</div>
            <div className="text-xs text-stone-500">Active upcoming</div>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
            <div className="text-lg font-bold text-stone-900">
              {events.reduce((sum, e) => sum + e.rsvpCount, 0)}
            </div>
            <div className="text-xs text-stone-500">Total RSVPs across club</div>
          </div>
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
        >
          {actionError}
        </div>
      ) : null}

      {loading ? (
        <LoadingState message="Loading host events…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadHostEvents()} />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events scheduled yet"
          description="Publish your first chess, book reading, discussion, or debate meetup."
          action={
            <Link
              to="/host/events/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </Link>
          }
        />
      ) : (
        <div className="space-y-3.5">
          {events.map((event) => {
            const isCancelled = event.status === 'CANCELLED';
            const attendeesOpen = openAttendeesId === event.id;
            const attendees = attendeesByEvent[event.id] ?? [];
            const loadingAttendees = loadingAttendeesId === event.id;

            return (
              <article
                key={event.id}
                className={`space-y-3 rounded-2xl border bg-white p-4 shadow-2xs ${
                  isCancelled ? 'border-rose-200 bg-rose-50/20' : 'border-stone-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <EventTypeBadge type={event.type} />
                  <EventStatusBadges event={event} />
                </div>

                <div>
                  <h2 className="text-base font-bold text-stone-900">{event.title}</h2>
                  <p className="mt-1 text-xs text-stone-500">
                    Hosted by <span className="font-medium text-stone-700">{event.hostName}</span>
                  </p>
                </div>

                <div className="space-y-1 text-xs text-stone-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                    <span>
                      {formatEventDate(event.date)} · {formatEventTime(event.time)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                    <span>{event.venue}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    onClick={() => void handleToggleAttendees(event.id)}
                    aria-expanded={attendeesOpen}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100"
                  >
                    <Users className="h-3.5 w-3.5 text-stone-600" />
                    RSVPs ({event.rsvpCount}/{event.seatLimit})
                    {attendeesOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {!isCancelled ? (
                    <>
                      <Link
                        to={`/host/events/${event.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>

                      {confirmCancelId === event.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={cancellingId === event.id}
                            onClick={() => void handleCancelEvent(event.id)}
                            className="rounded-xl bg-rose-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-800 disabled:opacity-60"
                          >
                            {cancellingId === event.id ? 'Cancelling…' : 'Confirm Cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="rounded-xl border border-stone-200 px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(event.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Cancel Event
                        </button>
                      )}
                    </>
                  ) : null}
                </div>

                {attendeesOpen ? (
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Who Has RSVPed
                    </div>
                    {loadingAttendees ? (
                      <p className="mt-2 text-xs text-stone-500">Loading attendee list…</p>
                    ) : attendees.length === 0 ? (
                      <p className="mt-2 text-xs text-stone-500">
                        No members have RSVPed to this event yet.
                      </p>
                    ) : (
                      <ul className="mt-2 divide-y divide-stone-200/70">
                        {attendees.map((person) => (
                          <li
                            key={person.rsvpId}
                            className="flex items-center justify-between py-1.5 text-xs"
                          >
                            <span className="font-medium text-stone-800">
                              {person.userName}
                            </span>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-stone-600">
                              {person.userRole}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
