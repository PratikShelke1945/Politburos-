import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EventForm } from '../components/EventForm';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useAuth } from '../context/AuthContext';
import { CLUB_VENUES } from '../data/venues';
import { communityService } from '../services/communityService';
import type { EventDetails, EventFormInput } from '../types';

function getDefaultDateOffset(days = 3): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function HostEventFormPage() {
  const { eventId } = useParams<{ eventId?: string }>();
  const isEditing = Boolean(eventId);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [existingEvent, setExistingEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadExisting = useCallback(async () => {
    if (!eventId || !currentUser) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await communityService.getEventById(eventId, currentUser.id);
      if (data.status === 'CANCELLED') {
        setLoadError('Cancelled events cannot be edited.');
      } else {
        setExistingEvent(data);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load event.');
    } finally {
      setLoading(false);
    }
  }, [eventId, currentUser]);

  useEffect(() => {
    if (isEditing) {
      void loadExisting();
    }
  }, [isEditing, loadExisting]);

  async function handleSubmit(values: EventFormInput) {
    if (!currentUser) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      if (isEditing && eventId) {
        await communityService.updateEvent(eventId, values, currentUser.id);
      } else {
        await communityService.createEvent(values, currentUser.id);
      }
      navigate('/host', { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not save event.');
      setSubmitting(false);
    }
  }

  const defaultType =
    currentUser?.hostTrack === 'reading'
      ? 'books'
      : currentUser?.hostTrack === 'debate'
        ? 'debate'
        : 'chess';

  const initialValues: EventFormInput = existingEvent
    ? {
        title: existingEvent.title,
        type: existingEvent.type,
        description: existingEvent.description,
        date: existingEvent.date,
        time: existingEvent.time,
        venue: existingEvent.venue,
        seatLimit: existingEvent.seatLimit,
      }
    : {
        title: '',
        type: defaultType,
        description: '',
        date: getDefaultDateOffset(3),
        time: '18:00',
        venue: CLUB_VENUES[0].label,
        seatLimit: 10,
      };

  return (
    <div className="space-y-4">
      <Link
        to="/host"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Host Dashboard
      </Link>

      <div>
        <h1 className="text-xl font-bold tracking-tight text-stone-900">
          {isEditing ? 'Edit Meetup' : 'Create New Meetup'}
        </h1>
        <p className="mt-0.5 text-sm text-stone-600">
          {isEditing
            ? 'Update meetup details or adjust seat limits.'
            : 'Schedule an upcoming Politburos session in PCMC or Pune.'}
        </p>
      </div>

      {loading ? (
        <LoadingState message="Loading event for editing…" />
      ) : loadError ? (
        <ErrorState
          message={loadError}
          onRetry={isEditing ? () => void loadExisting() : undefined}
        />
      ) : (
        <EventForm
          initialValues={initialValues}
          minSeatLimit={existingEvent ? Math.max(1, existingEvent.rsvpCount) : 1}
          submitLabel={isEditing ? 'Save Changes' : 'Publish Meetup'}
          submitting={submitting}
          submitError={submitError}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/host')}
        />
      )}
    </div>
  );
}
