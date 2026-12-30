export type UserRole = 'MEMBER' | 'HOST' | 'ADMIN';

export type HostTrack = 'chess' | 'reading' | 'debate';

export type EventType = 'chess' | 'books' | 'discussion' | 'debate';

export type EventStatus = 'UPCOMING' | 'CANCELLED';

export type HostApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
  phone?: string;
  hostTrack?: HostTrack;
  bio?: string;
}

export interface HostApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  hostTrack: HostTrack;
  bio: string;
  status: HostApplicationStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNote?: string;
}

export interface MemberRegistrationInput {
  name: string;
  email: string;
  bio?: string;
}

export interface HostApplicationInput {
  name: string;
  email: string;
  phone: string;
  hostTrack: HostTrack;
  bio: string;
}

export interface ClubEvent {
  id: string;
  title: string;
  type: EventType;
  description: string;
  date: string; // ISO calendar date: YYYY-MM-DD
  time: string; // 24h local time: HH:mm
  venue: string;
  seatLimit: number;
  hostId: string;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Rsvp {
  id: string;
  eventId: string;
  userId: string;
  createdAt: string;
}

/** Enriched event view model returned by the service layer (mirrors a future Spring Boot DTO) */
export interface EventDetails extends ClubEvent {
  hostName: string;
  rsvpCount: number;
  seatsLeft: number;
  isFull: boolean;
  hasUserRsvped: boolean;
}

export interface EventAttendee {
  rsvpId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  rsvpedAt: string;
}

export interface EventFormInput {
  title: string;
  type: EventType;
  description: string;
  date: string;
  time: string;
  venue: string;
  seatLimit: number;
}

export type EventFormErrors = Partial<Record<keyof EventFormInput, string>>;

export type ServiceErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION';

export class ServiceError extends Error {
  code: ServiceErrorCode;

  constructor(code: ServiceErrorCode, message: string) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
  }
}

export interface CommunityDatabase {
  users: User[];
  events: ClubEvent[];
  rsvps: Rsvp[];
  hostApplications: HostApplication[];
}
