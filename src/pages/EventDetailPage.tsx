import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/StateViews';
import { EventStatusBadges, EventTypeBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { communityService } from '../services/communityService';
import type { EventDetails } from '../types';
import { formatEventDate, formatEventTime } from '../utils/eventDisplay';

export function EventDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { currentUser } = useAuth();

  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadEvent = useCallback(async () => {
    if (!eventId || !currentUser) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await communityService.getEventById(eventId, currentUser.id);
      setEvent(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load event details.');
    } finally {
      setLoading(false);
    }
  }, [eventId, currentUser]);

  useEffect(() => {
    void loadEvent();
  }, [loadEvent]);

  async function handleRsvp() {
    if (!event || !currentUser) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const updated = await communityService.rsvpToEvent(event.id, currentUser.id);
      setEvent(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not complete RSVP.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelRsvp() {
    if (!event || !currentUser) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const updated = await communityService.cancelRsvp(event.id, currentUser.id);
      setEvent(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not cancel RSVP.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      {loading ? (
        <LoadingState message="Loading meetup details…" />
      ) : loadError || !event ? (
        <ErrorState
          title="Event unavailable"
          message={loadError ?? 'This event could not be found.'}
          onRetry={() => void loadEvent()}
        />
      ) : (
        <article className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <EventTypeBadge type={event.type} />
            <EventStatusBadges event={event} />
          </div>

          <div>
            <h1 className="text-xl font-bold leading-snug text-stone-900">
              {event.title}
            </h1>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-stone-700">
              {event.description}
            </p>
          </div>

          <dl className="grid gap-3 rounded-xl bg-stone-50 p-4 text-sm">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
              <div>
                <dt className="text-xs font-medium text-stone-500">Date</dt>
                <dd className="font-medium text-stone-900">
                  {formatEventDate(event.date)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
              <div>
                <dt className="text-xs font-medium text-stone-500">Time</dt>
                <dd className="font-medium text-stone-900">
                  {formatEventTime(event.time)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
              <div>
                <dt className="text-xs font-medium text-stone-500">Venue</dt>
                <dd className="font-medium text-stone-900">{event.venue}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
              <div>
                <dt className="text-xs font-medium text-stone-500">Host</dt>
                <dd className="font-medium text-stone-900">{event.hostName}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
              <div>
                <dt className="text-xs font-medium text-stone-500">Availability</dt>
                <dd className="font-medium text-stone-900">
                  {event.seatsLeft} {event.seatsLeft === 1 ? 'seat' : 'seats'} left ({event.rsvpCount}/
                  {event.seatLimit} RSVPed)
                </dd>
              </div>
            </div>
          </dl>

          {actionError ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              {actionError}
            </div>
          ) : null}

          {event.status === 'CANCELLED' ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900">
              This meetup has been cancelled by the host. RSVPs are closed.
            </div>
          ) : event.hasUserRsvped ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                <span>You have reserved a seat for this meetup.</span>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleCancelRsvp()}
                className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-50 active:scale-[0.99] disabled:opacity-60"
              >
                {submitting ? 'Cancelling RSVP…' : 'Cancel RSVP'}
              </button>
            </div>
          ) : event.isFull ? (
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-xl bg-stone-200 px-4 py-3 text-sm font-semibold text-stone-500"
            >
              Event Full — No Seats Left
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleRsvp()}
              className="w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? 'Saving RSVP…' : 'RSVP for this meetup'}
            </button>
          )}
          {currentUser?.role === 'HOST' ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4 text-xs">
              <span className="font-medium text-stone-500">Host controls</span>
              <div className="flex items-center gap-2">
                {event.status !== 'CANCELLED' ? (
                  <Link
                    to={`/host/events/${event.id}/edit`}
                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 font-semibold text-stone-800 transition hover:bg-stone-100"
                  >
                    Edit Event
                  </Link>
                ) : null}
                <Link
                  to="/host"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 font-semibold text-amber-900 transition hover:bg-amber-100"
                >
                  Host Dashboard
                </Link>
              </div>
            </div>
          ) : null}
        </article>
      )}
    </div>
  );
}
