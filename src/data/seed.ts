import type { CommunityDatabase } from '../types';
import { CLUB_VENUES } from './venues';

function formatLocalDateOffset(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSeedDatabase(): CommunityDatabase {
  const nowIso = new Date().toISOString();

  const [pcmcLibrary, pcmcPark, puneCafe, puneCourtyard] = CLUB_VENUES;

  const users: CommunityDatabase['users'] = [
    {
      id: 'admin-1',
      name: 'Politburos Admin',
      role: 'ADMIN',
      email: 'admin@politburos.club',
      bio: 'Club administrator — reviews and approves new host applications',
    },
    {
      id: 'u-1',
      name: 'Aarav Kulkarni',
      role: 'HOST',
      email: 'aarav.kulkarni@gmail.com',
      hostTrack: 'chess',
      bio: 'Chess coordinator & endgames enthusiast',
    },
    {
      id: 'u-2',
      name: 'Meera Deshmukh',
      role: 'HOST',
      email: 'meera.deshmukh@gmail.com',
      hostTrack: 'reading',
      bio: 'Fiction & translated literature host',
    },
    {
      id: 'u-3',
      name: 'Rohan Joshi',
      role: 'HOST',
      email: 'rohan.joshi@gmail.com',
      hostTrack: 'debate',
      bio: 'Civic debates & philosophy circle lead',
    },
    { id: 'u-4', name: 'Ananya Nair', role: 'MEMBER', email: 'ananya.nair@gmail.com', bio: 'Weekend blitz player & sci-fi reader' },
    { id: 'u-5', name: 'Kabir Mehta', role: 'MEMBER', email: 'kabir.mehta@gmail.com', bio: 'Enjoys structured Oxford-style debates' },
    { id: 'u-6', name: 'Priya Sharma', role: 'MEMBER', email: 'priya.sharma@gmail.com', bio: 'Non-fiction essays & tea' },
    { id: 'u-7', name: 'Vikram Rao', role: 'MEMBER', email: 'vikram.rao@gmail.com', bio: 'Sicilian Defense fan, learning French' },
    { id: 'u-8', name: 'Sneha Patil', role: 'MEMBER', email: 'sneha.patil@gmail.com', bio: 'Urban design & community discussions' },
    { id: 'u-9', name: 'Devansh Kapoor', role: 'MEMBER', email: 'devansh.kapoor@gmail.com', bio: 'Classic Russian novels & rapid chess' },
    { id: 'u-10', name: 'Nandini Iyer', role: 'MEMBER', email: 'nandini.iyer@gmail.com', bio: 'Ethics, tech policy, and poetry' },
    { id: 'u-11', name: 'Arjun Verma', role: 'MEMBER', email: 'arjun.verma@gmail.com', bio: 'Casual board player & history buff' },
    { id: 'u-12', name: 'Tara Banerjee', role: 'MEMBER', email: 'tara.banerjee@gmail.com', bio: 'Short stories & book club regular' },
    { id: 'u-13', name: 'Siddharth Menon', role: 'MEMBER', email: 'siddharth.menon@gmail.com', bio: 'Economics & policy debates' },
    { id: 'u-14', name: 'Kavya Reddy', role: 'MEMBER', email: 'kavya.reddy@gmail.com', bio: 'Mystery novels & puzzles' },
    { id: 'u-15', name: 'Ishaan Gupta', role: 'MEMBER', email: 'ishaan.gupta@gmail.com', bio: 'Queen’s Gambit learner' },
    { id: 'u-16', name: 'Rhea D’Souza', role: 'MEMBER', email: 'rhea.dsouza@gmail.com', bio: 'Memoirs & Sunday roundtable talks' },
    { id: 'u-17', name: 'Nikhil Bhat', role: 'MEMBER', email: 'nikhil.bhat@gmail.com', bio: 'Tournament clock keeper & essays' },
    { id: 'u-18', name: 'Aditi Gokhale', role: 'MEMBER', email: 'aditi.gokhale@gmail.com', bio: 'Literary fiction & local history' },
    { id: 'u-19', name: 'Karan Malhotra', role: 'MEMBER', email: 'karan.malhotra@gmail.com', bio: 'Devil’s advocate in every debate' },
    { id: 'u-20', name: 'Zoya Khan', role: 'MEMBER', email: 'zoya.khan@gmail.com', bio: 'Architecture books & rapid chess' },
  ];

  const events: CommunityDatabase['events'] = [
    {
      id: 'evt-1',
      title: 'Friday Rapid Chess & Endgame Lab',
      type: 'chess',
      description:
        'Three relaxed 15+10 rapid rounds followed by a group breakdown of rook-and-pawn endgames. Boards and clocks are provided; all ratings welcome.',
      date: formatLocalDateOffset(2),
      time: '18:30',
      venue: pcmcLibrary.label,
      seatLimit: 10,
      hostId: 'u-1',
      status: 'UPCOMING',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'evt-2',
      title: 'Book Circle: The Remains of the Day',
      type: 'books',
      description:
        'Deep dive into Kazuo Ishiguro’s restraint, unreliable memory, and quiet tragedy. Read through Chapter 5 if you haven’t finished—spoilers for the ending will be flagged.',
      date: formatLocalDateOffset(4),
      time: '11:00',
      venue: puneCafe.label,
      seatLimit: 8,
      hostId: 'u-2',
      status: 'UPCOMING',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'evt-3',
      title: 'Debate: Should Cities Ban Private Cars in Cores?',
      type: 'debate',
      description:
        'Two 3-person teams argue for and against car-free downtowns in Pune and PCMC, followed by an open floor vote and rebuttal round.',
      date: formatLocalDateOffset(6),
      time: '17:30',
      venue: puneCourtyard.label,
      seatLimit: 6,
      hostId: 'u-3',
      status: 'UPCOMING',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'evt-4',
      title: 'Sunday Salon: Attention in an Age of Feeds',
      type: 'discussion',
      description:
        'Unstructured roundtable on how we choose what to read, slow media habits, and rebuilding neighborhood third places. Bring one short quote or article.',
      date: formatLocalDateOffset(8),
      time: '16:00',
      venue: pcmcPark.label,
      seatLimit: 12,
      hostId: 'u-3',
      status: 'UPCOMING',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'evt-5',
      title: 'Midweek Blitz Chess Ladder',
      type: 'chess',
      description:
        'Fast 5+3 blitz pairings with rotating boards. Great practice for sharp tactics and time trouble.',
      date: formatLocalDateOffset(10),
      time: '19:00',
      venue: pcmcPark.label,
      seatLimit: 12,
      hostId: 'u-1',
      status: 'UPCOMING',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'evt-6',
      title: 'Short Story Evening: Borges & Calvino',
      type: 'books',
      description:
        'We will read two short pieces aloud ("The Library of Babel" and "If on a winter’s night" excerpt) and unpack labyrinth motifs.',
      date: formatLocalDateOffset(13),
      time: '18:00',
      venue: puneCafe.label,
      seatLimit: 10,
      hostId: 'u-2',
      status: 'UPCOMING',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const rsvps: CommunityDatabase['rsvps'] = [
    { id: 'rsvp-1', eventId: 'evt-1', userId: 'u-4', createdAt: nowIso },
    { id: 'rsvp-2', eventId: 'evt-1', userId: 'u-7', createdAt: nowIso },
    { id: 'rsvp-3', eventId: 'evt-1', userId: 'u-9', createdAt: nowIso },
    { id: 'rsvp-4', eventId: 'evt-1', userId: 'u-11', createdAt: nowIso },
    { id: 'rsvp-5', eventId: 'evt-1', userId: 'u-15', createdAt: nowIso },
    { id: 'rsvp-6', eventId: 'evt-1', userId: 'u-17', createdAt: nowIso },
    { id: 'rsvp-7', eventId: 'evt-1', userId: 'u-20', createdAt: nowIso },

    { id: 'rsvp-8', eventId: 'evt-2', userId: 'u-1', createdAt: nowIso },
    { id: 'rsvp-9', eventId: 'evt-2', userId: 'u-4', createdAt: nowIso },
    { id: 'rsvp-10', eventId: 'evt-2', userId: 'u-6', createdAt: nowIso },
    { id: 'rsvp-11', eventId: 'evt-2', userId: 'u-12', createdAt: nowIso },
    { id: 'rsvp-12', eventId: 'evt-2', userId: 'u-14', createdAt: nowIso },
    { id: 'rsvp-13', eventId: 'evt-2', userId: 'u-18', createdAt: nowIso },

    { id: 'rsvp-14', eventId: 'evt-3', userId: 'u-2', createdAt: nowIso },
    { id: 'rsvp-15', eventId: 'evt-3', userId: 'u-5', createdAt: nowIso },
    { id: 'rsvp-16', eventId: 'evt-3', userId: 'u-8', createdAt: nowIso },
    { id: 'rsvp-17', eventId: 'evt-3', userId: 'u-10', createdAt: nowIso },
    { id: 'rsvp-18', eventId: 'evt-3', userId: 'u-13', createdAt: nowIso },
    { id: 'rsvp-19', eventId: 'evt-3', userId: 'u-19', createdAt: nowIso },

    { id: 'rsvp-20', eventId: 'evt-4', userId: 'u-1', createdAt: nowIso },
    { id: 'rsvp-21', eventId: 'evt-4', userId: 'u-8', createdAt: nowIso },
    { id: 'rsvp-22', eventId: 'evt-4', userId: 'u-10', createdAt: nowIso },
    { id: 'rsvp-23', eventId: 'evt-4', userId: 'u-16', createdAt: nowIso },
    { id: 'rsvp-24', eventId: 'evt-4', userId: 'u-18', createdAt: nowIso },

    { id: 'rsvp-25', eventId: 'evt-5', userId: 'u-3', createdAt: nowIso },
    { id: 'rsvp-26', eventId: 'evt-5', userId: 'u-7', createdAt: nowIso },
    { id: 'rsvp-27', eventId: 'evt-5', userId: 'u-15', createdAt: nowIso },

    { id: 'rsvp-28', eventId: 'evt-6', userId: 'u-6', createdAt: nowIso },
    { id: 'rsvp-29', eventId: 'evt-6', userId: 'u-12', createdAt: nowIso },
  ];

  const hostApplications: CommunityDatabase['hostApplications'] = [
    {
      id: 'app-1',
      name: 'Siddharth Menon',
      email: 'siddharth.menon@gmail.com',
      phone: '+91 98230 44120',
      hostTrack: 'debate',
      bio:
        'Over the past four years in Pune and PCMC, I have moderated weekly policy roundtables and collegiate parliamentary debates focused on urban mobility, public economics, and civic technology. What I enjoy most is structuring a 90-minute evening so that quieter first-time speakers still get uninterrupted floor time alongside experienced debaters. As a Politburos Debate Host, I plan to circulate concise two-page briefing notes three days before each session, pair seasoned and newer members into balanced three-person teams, and keep post-debate reflections constructive rather than adversarial. I live ten minutes from Bhandarkar Courtyard and can reliably bring printed motion sheets, timers, and opening prompts.',
      status: 'PENDING',
      submittedAt: nowIso,
    },
  ];

  return { users, events, rsvps, hostApplications };
}
