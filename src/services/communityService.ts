import { API_CONFIG } from '../config/api';
import { createSeedDatabase } from '../data/seed';
import {
  ServiceError,
  type ClubEvent,
  type CommunityDatabase,
  type EventAttendee,
  type EventDetails,
  type EventFormErrors,
  type EventFormInput,
  type EventType,
  type HostApplication,
  type HostApplicationInput,
  type MemberRegistrationInput,
  type User,
} from '../types';

const DB_STORAGE_KEY = 'pcmc_community_db_v3';
const LEGACY_STORAGE_KEYS = ['pcmc_community_db_v1', 'pcmc_community_db_v2'];
const SESSION_STORAGE_KEY = 'pcmc_session_user_id_v1';
const SIMULATED_DELAY_MS = 100;

export const MIN_HOST_BIO_CHARS = 500;
export const ADMIN_DEMO_PASSCODE = 'admin2026';

/**
 * Current runtime data mode from centralized API_CONFIG.
 * While `dataMode === 'mock'`, all async methods read/write localStorage.
 * When Spring Boot + PostgreSQL are introduced, swap method bodies to call `apiRequest(API_ENDPOINTS...)`.
 */
export const CURRENT_DATA_MODE = API_CONFIG.dataMode;

function delay(ms = SIMULATED_DELAY_MS): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function getLocalNowKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function readDatabase(): CommunityDatabase {
  const raw = window.localStorage.getItem(DB_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<CommunityDatabase>;
      if (
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.events) &&
        Array.isArray(parsed.rsvps) &&
        Array.isArray(parsed.hostApplications)
      ) {
        return parsed as CommunityDatabase;
      }
    } catch {
      // Fall through to re-seed corrupted storage
    }
  }

  for (const key of LEGACY_STORAGE_KEYS) {
    window.localStorage.removeItem(key);
  }
  const seeded = createSeedDatabase();
  writeDatabase(seeded);
  return seeded;
}

function writeDatabase(db: CommunityDatabase): void {
  window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function toEventDetails(
  event: ClubEvent,
  db: CommunityDatabase,
  currentUserId?: string
): EventDetails {
  const host = db.users.find((u) => u.id === event.hostId);
  const eventRsvps = db.rsvps.filter((r) => r.eventId === event.id);
  const rsvpCount = eventRsvps.length;
  const seatsLeft = Math.max(0, event.seatLimit - rsvpCount);

  return {
    ...event,
    hostName: host?.name ?? 'Community Host',
    rsvpCount,
    seatsLeft,
    isFull: seatsLeft === 0,
    hasUserRsvped: currentUserId
      ? eventRsvps.some((r) => r.userId === currentUserId)
      : false,
  };
}

function compareEventsChronologically(a: ClubEvent, b: ClubEvent): number {
  const keyA = `${a.date}T${a.time}`;
  const keyB = `${b.date}T${b.time}`;
  return keyA.localeCompare(keyB);
}

function requireHostUser(db: CommunityDatabase, userId: string): User {
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    throw new ServiceError('UNAUTHORIZED', 'Please sign in to continue.');
  }
  if (user.role !== 'HOST') {
    throw new ServiceError('FORBIDDEN', 'Only hosts can perform this action.');
  }
  return user;
}

function requireAdminUser(db: CommunityDatabase, userId: string): User {
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    throw new ServiceError('UNAUTHORIZED', 'Please sign in to continue.');
  }
  if (user.role !== 'ADMIN') {
    throw new ServiceError('FORBIDDEN', 'Only the club admin can perform this action.');
  }
  return user;
}

export function isGmailAddress(email: string): boolean {
  return /^[^\s@]+@gmail\.com$/i.test(email.trim());
}

export function isValidEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhoneNumber(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateMemberRegistration(
  input: MemberRegistrationInput
): Partial<Record<keyof MemberRegistrationInput, string>> {
  const errors: Partial<Record<keyof MemberRegistrationInput, string>> = {};
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Full name is required (at least 2 characters).';
  }
  if (!input.email.trim()) {
    errors.email = 'Gmail address is required.';
  } else if (!isGmailAddress(input.email)) {
    errors.email = 'Members must register with a @gmail.com address.';
  }
  return errors;
}

export function validateHostApplication(
  input: HostApplicationInput
): Partial<Record<keyof HostApplicationInput, string>> {
  const errors: Partial<Record<keyof HostApplicationInput, string>> = {};
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Full name is required (at least 2 characters).';
  }
  if (!input.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmailAddress(input.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!input.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidPhoneNumber(input.phone)) {
    errors.phone = 'Enter a valid phone number (10 to 15 digits).';
  }
  if (!['chess', 'reading', 'debate'].includes(input.hostTrack)) {
    errors.hostTrack = 'Select one host role: Chess, Reading, or Debate.';
  }
  const bioLength = input.bio.trim().length;
  if (!bioLength) {
    errors.bio = 'A one-page bio explaining why you fit this host role is required.';
  } else if (bioLength < MIN_HOST_BIO_CHARS) {
    errors.bio = `Please write at least ${MIN_HOST_BIO_CHARS} characters (one-page statement). Currently ${bioLength}/${MIN_HOST_BIO_CHARS}.`;
  }
  return errors;
}

export function validateEventInput(
  input: EventFormInput,
  minSeatLimit = 1
): EventFormErrors {
  const errors: EventFormErrors = {};

  if (!input.title.trim()) {
    errors.title = 'Title is required.';
  } else if (input.title.trim().length < 4) {
    errors.title = 'Title must be at least 4 characters.';
  } else if (input.title.trim().length > 90) {
    errors.title = 'Title must be 90 characters or fewer.';
  }

  if (!['chess', 'books', 'discussion', 'debate'].includes(input.type)) {
    errors.type = 'Please select a valid event type.';
  }

  if (!input.description.trim()) {
    errors.description = 'Description is required.';
  } else if (input.description.trim().length < 15) {
    errors.description = 'Add a short description (at least 15 characters).';
  }

  if (!input.date) {
    errors.date = 'Date is required.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Enter a valid date.';
  }

  if (!input.time) {
    errors.time = 'Time is required.';
  } else if (!/^\d{2}:\d{2}$/.test(input.time)) {
    errors.time = 'Enter a valid time.';
  }

  if (input.date && input.time && !errors.date && !errors.time) {
    const eventKey = `${input.date}T${input.time}`;
    if (eventKey < getLocalNowKey()) {
      errors.date = 'Event date and time must be in the future.';
    }
  }

  if (!input.venue.trim()) {
    errors.venue = 'Venue is required.';
  } else if (input.venue.trim().length < 3) {
    errors.venue = 'Venue must be at least 3 characters.';
  }

  if (!Number.isInteger(input.seatLimit) || input.seatLimit < 1) {
    errors.seatLimit = 'Seat limit must be at least 1.';
  } else if (input.seatLimit > 50) {
    errors.seatLimit = 'Seat limit cannot exceed 50 for club meetups.';
  } else if (input.seatLimit < minSeatLimit) {
    errors.seatLimit = `Seat limit cannot be below current RSVPs (${minSeatLimit}).`;
  }

  return errors;
}

export const communityService = {
  async getUsers(): Promise<User[]> {
    await delay(50);
    const db = readDatabase();
    return [...db.users];
  },

  async getSessionUser(): Promise<User | null> {
    await delay(40);
    const userId = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!userId) return null;
    const db = readDatabase();
    return db.users.find((u) => u.id === userId) ?? null;
  },

  async loginAsUser(userId: string): Promise<User> {
    await delay(60);
    const db = readDatabase();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      throw new ServiceError('NOT_FOUND', 'Selected user account was not found.');
    }
    window.localStorage.setItem(SESSION_STORAGE_KEY, user.id);
    return user;
  },

  async loginByEmail(email: string): Promise<User> {
    await delay(60);
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      throw new ServiceError('VALIDATION', 'Enter your registered Gmail or email.');
    }
    const db = readDatabase();
    const user = db.users.find(
      (u) => u.role !== 'ADMIN' && u.email?.toLowerCase() === normalized
    );
    if (!user) {
      throw new ServiceError(
        'NOT_FOUND',
        'No Member or Host account found with that email. Register first or pick a sample account.'
      );
    }
    window.localStorage.setItem(SESSION_STORAGE_KEY, user.id);
    return user;
  },

  async loginAsAdmin(passcode: string): Promise<User> {
    await delay(80);
    if (passcode.trim() !== ADMIN_DEMO_PASSCODE) {
      throw new ServiceError('UNAUTHORIZED', 'Incorrect admin passcode.');
    }
    const db = readDatabase();
    const admin = db.users.find((u) => u.role === 'ADMIN');
    if (!admin) {
      throw new ServiceError('NOT_FOUND', 'Admin account is not configured.');
    }
    window.localStorage.setItem(SESSION_STORAGE_KEY, admin.id);
    return admin;
  },

  async registerMember(input: MemberRegistrationInput): Promise<User> {
    await delay();
    const errors = validateMemberRegistration(input);
    if (Object.keys(errors).length > 0) {
      throw new ServiceError(
        'VALIDATION',
        Object.values(errors)[0] ?? 'Invalid registration details.'
      );
    }

    const db = readDatabase();
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = db.users.find(
      (u) => u.email?.toLowerCase() === normalizedEmail
    );
    if (existing) {
      throw new ServiceError(
        'CONFLICT',
        'An account with this Gmail already exists. Sign in with your email instead.'
      );
    }

    const newUser: User = {
      id: generateId('u'),
      name: input.name.trim(),
      role: 'MEMBER',
      email: normalizedEmail,
      bio: input.bio?.trim() || 'New Politburos member',
    };

    db.users.push(newUser);
    writeDatabase(db);
    window.localStorage.setItem(SESSION_STORAGE_KEY, newUser.id);
    return newUser;
  },

  async applyForHost(input: HostApplicationInput): Promise<HostApplication> {
    await delay();
    const errors = validateHostApplication(input);
    if (Object.keys(errors).length > 0) {
      throw new ServiceError(
        'VALIDATION',
        Object.values(errors)[0] ?? 'Invalid host application details.'
      );
    }

    const db = readDatabase();
    const normalizedEmail = input.email.trim().toLowerCase();

    const existingHost = db.users.find(
      (u) => u.email?.toLowerCase() === normalizedEmail && u.role === 'HOST'
    );
    if (existingHost) {
      throw new ServiceError('CONFLICT', 'This email already belongs to an approved Host.');
    }

    const pendingApp = db.hostApplications.find(
      (a) => a.email.toLowerCase() === normalizedEmail && a.status === 'PENDING'
    );
    if (pendingApp) {
      throw new ServiceError(
        'CONFLICT',
        'A host application for this email is already pending admin approval.'
      );
    }

    const application: HostApplication = {
      id: generateId('app'),
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      hostTrack: input.hostTrack,
      bio: input.bio.trim(),
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
    };

    db.hostApplications.unshift(application);
    writeDatabase(db);
    return application;
  },

  async getHostApplications(adminId: string): Promise<HostApplication[]> {
    await delay();
    const db = readDatabase();
    requireAdminUser(db, adminId);

    const statusOrder: Record<HostApplication['status'], number> = {
      PENDING: 0,
      APPROVED: 1,
      REJECTED: 2,
    };

    return [...db.hostApplications].sort((a, b) => {
      const diff = statusOrder[a.status] - statusOrder[b.status];
      if (diff !== 0) return diff;
      return b.submittedAt.localeCompare(a.submittedAt);
    });
  },

  async approveHostApplication(
    applicationId: string,
    adminId: string
  ): Promise<HostApplication> {
    await delay();
    const db = readDatabase();
    requireAdminUser(db, adminId);

    const application = db.hostApplications.find((a) => a.id === applicationId);
    if (!application) {
      throw new ServiceError('NOT_FOUND', 'Host application not found.');
    }
    if (application.status !== 'PENDING') {
      throw new ServiceError('CONFLICT', 'This application has already been reviewed.');
    }

    const nowIso = new Date().toISOString();
    application.status = 'APPROVED';
    application.reviewedAt = nowIso;
    application.reviewedBy = adminId;

    const existingUser = db.users.find(
      (u) => u.email?.toLowerCase() === application.email.toLowerCase()
    );
    const trackLabel =
      application.hostTrack === 'chess'
        ? 'Chess'
        : application.hostTrack === 'reading'
          ? 'Reading'
          : 'Debate';

    if (existingUser) {
      existingUser.role = 'HOST';
      existingUser.hostTrack = application.hostTrack;
      existingUser.phone = application.phone;
      existingUser.bio = `${trackLabel} Host · ${application.bio.slice(0, 72)}…`;
    } else {
      db.users.push({
        id: generateId('u'),
        name: application.name,
        role: 'HOST',
        email: application.email,
        phone: application.phone,
        hostTrack: application.hostTrack,
        bio: `${trackLabel} Host · ${application.bio.slice(0, 72)}…`,
      });
    }

    writeDatabase(db);
    return application;
  },

  async rejectHostApplication(
    applicationId: string,
    adminId: string,
    reviewNote?: string
  ): Promise<HostApplication> {
    await delay();
    const db = readDatabase();
    requireAdminUser(db, adminId);

    const application = db.hostApplications.find((a) => a.id === applicationId);
    if (!application) {
      throw new ServiceError('NOT_FOUND', 'Host application not found.');
    }
    if (application.status !== 'PENDING') {
      throw new ServiceError('CONFLICT', 'This application has already been reviewed.');
    }

    application.status = 'REJECTED';
    application.reviewedAt = new Date().toISOString();
    application.reviewedBy = adminId;
    if (reviewNote?.trim()) {
      application.reviewNote = reviewNote.trim();
    }

    writeDatabase(db);
    return application;
  },

  async logout(): Promise<void> {
    await delay(30);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  },

  async getUpcomingEvents(
    currentUserId: string,
    filterType: EventType | 'all' = 'all'
  ): Promise<EventDetails[]> {
    await delay();
    const db = readDatabase();
    const nowKey = getLocalNowKey();

    return db.events
      .filter((event) => {
        if (event.status !== 'UPCOMING') return false;
        if (`${event.date}T${event.time}` < nowKey) return false;
        if (filterType !== 'all' && event.type !== filterType) return false;
        return true;
      })
      .sort(compareEventsChronologically)
      .map((event) => toEventDetails(event, db, currentUserId));
  },

  async getEventById(eventId: string, currentUserId: string): Promise<EventDetails> {
    await delay();
    const db = readDatabase();
    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      throw new ServiceError('NOT_FOUND', 'Event could not be found.');
    }
    return toEventDetails(event, db, currentUserId);
  },

  async getMyEvents(currentUserId: string): Promise<EventDetails[]> {
    await delay();
    const db = readDatabase();
    const user = db.users.find((u) => u.id === currentUserId);
    if (!user) {
      throw new ServiceError('UNAUTHORIZED', 'Please sign in to view your events.');
    }

    const rsvpedEventIds = new Set(
      db.rsvps.filter((r) => r.userId === currentUserId).map((r) => r.eventId)
    );

    return db.events
      .filter((event) => rsvpedEventIds.has(event.id))
      .sort(compareEventsChronologically)
      .map((event) => toEventDetails(event, db, currentUserId));
  },

  async rsvpToEvent(eventId: string, userId: string): Promise<EventDetails> {
    await delay();
    const db = readDatabase();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      throw new ServiceError('UNAUTHORIZED', 'Please sign in to RSVP.');
    }

    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      throw new ServiceError('NOT_FOUND', 'Event could not be found.');
    }

    if (event.status !== 'UPCOMING') {
      throw new ServiceError('CONFLICT', 'This event has been cancelled.');
    }

    if (`${event.date}T${event.time}` < getLocalNowKey()) {
      throw new ServiceError('CONFLICT', 'Cannot RSVP to an event that has already passed.');
    }

    const existing = db.rsvps.find((r) => r.eventId === eventId && r.userId === userId);
    if (existing) {
      throw new ServiceError('CONFLICT', 'You have already RSVPed to this event.');
    }

    const currentCount = db.rsvps.filter((r) => r.eventId === eventId).length;
    if (currentCount >= event.seatLimit) {
      throw new ServiceError('CONFLICT', 'This event is already full.');
    }

    db.rsvps.push({
      id: generateId('rsvp'),
      eventId,
      userId,
      createdAt: new Date().toISOString(),
    });
    writeDatabase(db);

    return toEventDetails(event, db, userId);
  },

  async cancelRsvp(eventId: string, userId: string): Promise<EventDetails> {
    await delay();
    const db = readDatabase();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      throw new ServiceError('UNAUTHORIZED', 'Please sign in to cancel your RSVP.');
    }

    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      throw new ServiceError('NOT_FOUND', 'Event could not be found.');
    }

    const rsvpIndex = db.rsvps.findIndex(
      (r) => r.eventId === eventId && r.userId === userId
    );
    if (rsvpIndex === -1) {
      throw new ServiceError('NOT_FOUND', 'You do not have an active RSVP for this event.');
    }

    db.rsvps.splice(rsvpIndex, 1);
    writeDatabase(db);

    return toEventDetails(event, db, userId);
  },

  async getHostEvents(hostId: string): Promise<EventDetails[]> {
    await delay();
    const db = readDatabase();
    requireHostUser(db, hostId);

    return [...db.events]
      .sort(compareEventsChronologically)
      .map((event) => toEventDetails(event, db, hostId));
  },

  async createEvent(input: EventFormInput, hostId: string): Promise<EventDetails> {
    await delay();
    const db = readDatabase();
    requireHostUser(db, hostId);

    const errors = validateEventInput(input);
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0] ?? 'Invalid event details.';
      throw new ServiceError('VALIDATION', firstError);
    }

    const nowIso = new Date().toISOString();
    const newEvent: ClubEvent = {
      id: generateId('evt'),
      title: input.title.trim(),
      type: input.type,
      description: input.description.trim(),
      date: input.date,
      time: input.time,
      venue: input.venue.trim(),
      seatLimit: input.seatLimit,
      hostId,
      status: 'UPCOMING',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.events.push(newEvent);
    writeDatabase(db);

    return toEventDetails(newEvent, db, hostId);
  },

  async updateEvent(
    eventId: string,
    input: EventFormInput,
    hostId: string
  ): Promise<EventDetails> {
    await delay();
    const db = readDatabase();
    requireHostUser(db, hostId);

    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      throw new ServiceError('NOT_FOUND', 'Event could not be found.');
    }

    if (event.status === 'CANCELLED') {
      throw new ServiceError('CONFLICT', 'Cancelled events cannot be edited.');
    }

    const currentRsvpCount = db.rsvps.filter((r) => r.eventId === eventId).length;
    const errors = validateEventInput(input, currentRsvpCount);
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0] ?? 'Invalid event details.';
      throw new ServiceError('VALIDATION', firstError);
    }

    event.title = input.title.trim();
    event.type = input.type;
    event.description = input.description.trim();
    event.date = input.date;
    event.time = input.time;
    event.venue = input.venue.trim();
    event.seatLimit = input.seatLimit;
    event.updatedAt = new Date().toISOString();

    writeDatabase(db);
    return toEventDetails(event, db, hostId);
  },

  async cancelEvent(eventId: string, hostId: string): Promise<EventDetails> {
    await delay();
    const db = readDatabase();
    requireHostUser(db, hostId);

    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      throw new ServiceError('NOT_FOUND', 'Event could not be found.');
    }

    if (event.status === 'CANCELLED') {
      throw new ServiceError('CONFLICT', 'Event is already cancelled.');
    }

    event.status = 'CANCELLED';
    event.updatedAt = new Date().toISOString();
    writeDatabase(db);

    return toEventDetails(event, db, hostId);
  },

  async getEventAttendees(eventId: string, hostId: string): Promise<EventAttendee[]> {
    await delay();
    const db = readDatabase();
    requireHostUser(db, hostId);

    const event = db.events.find((e) => e.id === eventId);
    if (!event) {
      throw new ServiceError('NOT_FOUND', 'Event could not be found.');
    }

    return db.rsvps
      .filter((r) => r.eventId === eventId)
      .map((rsvp) => {
        const attendee = db.users.find((u) => u.id === rsvp.userId);
        return {
          rsvpId: rsvp.id,
          userId: rsvp.userId,
          userName: attendee?.name ?? 'Unknown Member',
          userRole: attendee?.role ?? 'MEMBER',
          rsvpedAt: rsvp.createdAt,
        };
      })
      .sort((a, b) => a.userName.localeCompare(b.userName));
  },

  async resetDemoData(): Promise<void> {
    await delay(50);
    const seeded = createSeedDatabase();
    writeDatabase(seeded);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  },
};
