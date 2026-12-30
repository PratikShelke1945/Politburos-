import { useState, type FormEvent } from 'react';
import { CLUB_VENUES } from '../data/venues';
import { validateEventInput } from '../services/communityService';
import type { EventFormErrors, EventFormInput, EventType } from '../types';
import { EVENT_TYPE_OPTIONS } from '../utils/eventDisplay';

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function EventForm({
  initialValues,
  minSeatLimit = 1,
  submitLabel,
  submitting,
  submitError,
  onSubmit,
  onCancel,
}: {
  initialValues: EventFormInput;
  minSeatLimit?: number;
  submitLabel: string;
  submitting: boolean;
  submitError: string | null;
  onSubmit: (values: EventFormInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initialValues.title);
  const [type, setType] = useState<EventType>(initialValues.type);
  const [description, setDescription] = useState(initialValues.description);
  const [date, setDate] = useState(initialValues.date);
  const [time, setTime] = useState(initialValues.time);
  const [venue, setVenue] = useState(
    initialValues.venue || CLUB_VENUES[0].label
  );
  const [seatLimit, setSeatLimit] = useState(String(initialValues.seatLimit));
  const [errors, setErrors] = useState<EventFormErrors>({});

  const venueOptions = CLUB_VENUES.some((v) => v.label === venue)
    ? CLUB_VENUES
    : [{ id: 'custom', label: venue, city: 'PCMC' as const }, ...CLUB_VENUES];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedLimit = Number.parseInt(seatLimit, 10);
    const values: EventFormInput = {
      title,
      type,
      description,
      date,
      time,
      venue,
      seatLimit: Number.isNaN(parsedLimit) ? 0 : parsedLimit,
    };

    const validationErrors = validateEventInput(values, minSeatLimit);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    await onSubmit(values);
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      noValidate
      className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs"
    >
      {submitError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
        >
          {submitError}
        </div>
      ) : null}

      <div>
        <label htmlFor="event-title" className="block text-xs font-semibold text-stone-700">
          Event Title
        </label>
        <input
          id="event-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Saturday Endgame & Rapid Meetup"
          className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
        />
        {errors.title ? (
          <p className="mt-1 text-xs text-rose-700">{errors.title}</p>
        ) : null}
      </div>

      <div>
        <span className="block text-xs font-semibold text-stone-700">Event Type</span>
        <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {EVENT_TYPE_OPTIONS.map((option) => {
            const active = type === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setType(option.value)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {errors.type ? (
          <p className="mt-1 text-xs text-rose-700">{errors.type}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="event-description"
          className="block text-xs font-semibold text-stone-700"
        >
          Description
        </label>
        <textarea
          id="event-description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the format, book/motion, or what members should bring…"
          className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 focus:border-stone-900 focus:outline-none"
        />
        {errors.description ? (
          <p className="mt-1 text-xs text-rose-700">{errors.description}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="event-date" className="block text-xs font-semibold text-stone-700">
            Date
          </label>
          <input
            id="event-date"
            type="date"
            min={getTodayDateString()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
          {errors.date ? (
            <p className="mt-1 text-xs text-rose-700">{errors.date}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="event-time" className="block text-xs font-semibold text-stone-700">
            Time
          </label>
          <input
            id="event-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
          />
          {errors.time ? (
            <p className="mt-1 text-xs text-rose-700">{errors.time}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="event-venue" className="block text-xs font-semibold text-stone-700">
          Venue (PCMC &amp; Pune)
        </label>
        <select
          id="event-venue"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
        >
          {venueOptions.map((v) => (
            <option key={v.id} value={v.label}>
              {v.label}
            </option>
          ))}
        </select>
        {errors.venue ? (
          <p className="mt-1 text-xs text-rose-700">{errors.venue}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="event-seats" className="block text-xs font-semibold text-stone-700">
          Seat Limit
        </label>
        <input
          id="event-seats"
          type="number"
          min={minSeatLimit}
          max={50}
          value={seatLimit}
          onChange={(e) => setSeatLimit(e.target.value)}
          className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
        />
        {errors.seatLimit ? (
          <p className="mt-1 text-xs text-rose-700">{errors.seatLimit}</p>
        ) : (
          <p className="mt-1 text-[11px] text-stone-500">
            Between {minSeatLimit} and 50 seats.
          </p>
        )}
      </div>

      <div className="flex gap-2.5 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
        >
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
