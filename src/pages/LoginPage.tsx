import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Compass,
  Crown,
  KeyRound,
  Mail,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  UserPlus,
  Users,
} from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useAuth } from '../context/AuthContext';
import {
  ADMIN_DEMO_PASSCODE,
  MIN_HOST_BIO_CHARS,
  communityService,
  validateHostApplication,
  validateMemberRegistration,
} from '../services/communityService';
import type { HostTrack, User } from '../types';

type LoginTab = 'signin' | 'register' | 'admin' | 'about';
type RegisterMode = 'member' | 'host';

function getPostLoginPath(role: User['role'], requestedPath: string): string {
  if (role === 'ADMIN') {
    return requestedPath.startsWith('/admin') ? requestedPath : '/admin';
  }
  if (requestedPath === '/login' || requestedPath.startsWith('/admin')) {
    return '/events';
  }
  if (role !== 'HOST' && requestedPath.startsWith('/host')) {
    return '/events';
  }
  return requestedPath;
}

const HOST_TRACK_OPTIONS: { value: HostTrack; label: string; hint: string }[] = [
  { value: 'chess', label: 'Chess Host', hint: 'Rapid, blitz & endgames' },
  { value: 'reading', label: 'Reading Host', hint: 'Book circles & essays' },
  { value: 'debate', label: 'Debate Host', hint: 'Motions & roundtables' },
];

export function LoginPage() {
  const {
    currentUser,
    isInitializing,
    login,
    loginByEmail,
    loginAsAdmin,
    registerMember,
    resetDemoData,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from ?? '/events';

  const [activeTab, setActiveTab] = useState<LoginTab>('signin');
  const [registerMode, setRegisterMode] = useState<RegisterMode>('member');

  // Roster & direct email sign-in
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [emailLogin, setEmailLogin] = useState('');
  const [emailLoginError, setEmailLoginError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  // Member registration (Gmail only)
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberBio, setMemberBio] = useState('');
  const [memberErrors, setMemberErrors] = useState<Record<string, string>>({});
  const [memberSubmitError, setMemberSubmitError] = useState<string | null>(null);
  const [registeringMember, setRegisteringMember] = useState(false);

  // Host application
  const [hostName, setHostName] = useState('');
  const [hostEmail, setHostEmail] = useState('');
  const [hostPhone, setHostPhone] = useState('');
  const [hostTrack, setHostTrack] = useState<HostTrack>('chess');
  const [hostBio, setHostBio] = useState('');
  const [hostErrors, setHostErrors] = useState<Record<string, string>>({});
  const [hostSubmitError, setHostSubmitError] = useState<string | null>(null);
  const [hostSubmittedMessage, setHostSubmittedMessage] = useState<string | null>(null);
  const [submittingHostApp, setSubmittingHostApp] = useState(false);

  // Admin login
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [signingInAdmin, setSigningInAdmin] = useState(false);

  async function loadUsers() {
    setLoading(true);
    setError(null);
    try {
      const list = await communityService.getUsers();
      setUsers(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load sample users.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  if (!isInitializing && currentUser) {
    return (
      <Navigate to={getPostLoginPath(currentUser.role, fromPath)} replace />
    );
  }

  async function handleSelectUser(userId: string) {
    setSubmittingId(userId);
    setError(null);
    try {
      const user = await login(userId);
      navigate(getPostLoginPath(user.role, fromPath), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
      setSubmittingId(null);
    }
  }

  async function handleEmailSignIn(e: FormEvent) {
    e.preventDefault();
    setEmailLoginError(null);
    try {
      const user = await loginByEmail(emailLogin);
      navigate(getPostLoginPath(user.role, fromPath), { replace: true });
    } catch (err) {
      setEmailLoginError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  }

  async function handleMemberRegister(e: FormEvent) {
    e.preventDefault();
    setMemberSubmitError(null);
    const input = { name: memberName, email: memberEmail, bio: memberBio };
    const errs = validateMemberRegistration(input);
    setMemberErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setRegisteringMember(true);
    try {
      await registerMember(input);
      navigate('/events', { replace: true });
    } catch (err) {
      setMemberSubmitError(
        err instanceof Error ? err.message : 'Could not complete registration.'
      );
      setRegisteringMember(false);
    }
  }

  async function handleHostApply(e: FormEvent) {
    e.preventDefault();
    setHostSubmitError(null);
    setHostSubmittedMessage(null);
    const input = {
      name: hostName,
      email: hostEmail,
      phone: hostPhone,
      hostTrack,
      bio: hostBio,
    };
    const errs = validateHostApplication(input);
    setHostErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmittingHostApp(true);
    try {
      const app = await communityService.applyForHost(input);
      setHostSubmittedMessage(
        `Application received for ${app.name} (${app.hostTrack} host). The Politburos Admin will review and approve your host access.`
      );
      setHostName('');
      setHostEmail('');
      setHostPhone('');
      setHostBio('');
      setHostErrors({});
    } catch (err) {
      setHostSubmitError(
        err instanceof Error ? err.message : 'Could not submit host application.'
      );
    } finally {
      setSubmittingHostApp(false);
    }
  }

  async function handleAdminSignIn(e: FormEvent) {
    e.preventDefault();
    setAdminError(null);
    setSigningInAdmin(true);
    try {
      await loginAsAdmin(adminPasscode);
      navigate('/admin', { replace: true });
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Admin login failed.');
      setSigningInAdmin(false);
    }
  }

  async function handleResetDemo() {
    setResetting(true);
    try {
      await resetDemoData();
      await loadUsers();
    } finally {
      setResetting(false);
    }
  }

  const normalized = query.trim().toLowerCase();
  const visibleRoster = users.filter((u) => u.role !== 'ADMIN');
  const filteredUsers = visibleRoster.filter(
    (u) =>
      u.name.toLowerCase().includes(normalized) ||
      (u.email?.toLowerCase().includes(normalized) ?? false) ||
      (u.bio?.toLowerCase().includes(normalized) ?? false) ||
      u.role.toLowerCase().includes(normalized)
  );
  const hosts = filteredUsers.filter((u) => u.role === 'HOST');
  const members = filteredUsers.filter((u) => u.role === 'MEMBER');

  const bioCharCount = hostBio.trim().length;
  const bioWordCount = hostBio.trim() ? hostBio.trim().split(/\s+/).length : 0;
  const bioProgress = Math.min(100, Math.round((bioCharCount / MIN_HOST_BIO_CHARS) * 100));

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-[#faf8f5] px-4 py-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700">
            <span className="h-2 w-2 rounded-full bg-amber-600" />
            PCMC &amp; Pune · ~20 Members
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900">
            Politburos
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Chess, book reading, discussions &amp; debates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab((prev) => (prev === 'about' ? 'signin' : 'about'))}
          aria-expanded={activeTab === 'about'}
          aria-label="About Politburos — who we are and what we do"
          title="About Politburos"
          className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border transition active:scale-95 ${
            activeTab === 'about'
              ? 'border-stone-900 bg-stone-900 text-amber-300 shadow-sm'
              : 'border-stone-200 bg-white text-stone-900 shadow-2xs hover:border-amber-400 hover:bg-amber-50/50'
          }`}
        >
          <span className="text-xl leading-none" aria-hidden="true">
            ♞
          </span>
          <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider">
            About
          </span>
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Login options"
        className="mb-5 grid grid-cols-4 gap-1 rounded-xl border border-stone-200 bg-stone-100/80 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'signin'}
          onClick={() => setActiveTab('signin')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            activeTab === 'signin'
              ? 'bg-white text-stone-900 shadow-2xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'register'}
          onClick={() => setActiveTab('register')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            activeTab === 'register'
              ? 'bg-white text-stone-900 shadow-2xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Register
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'admin'}
          onClick={() => setActiveTab('admin')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            activeTab === 'admin'
              ? 'bg-white text-indigo-900 shadow-2xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Admin
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'about'}
          onClick={() => setActiveTab('about')}
          className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition ${
            activeTab === 'about'
              ? 'bg-white text-stone-900 shadow-2xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <span aria-hidden="true">♞</span>
          About
        </button>
      </div>

      {activeTab === 'about' ? (
        <section
          aria-label="About Politburos"
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-2xl text-amber-300">
              ♞
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Welcome to Politburos
              </h2>
              <p className="text-xs text-stone-500">
                Small-table gatherings across PCMC &amp; Pune
              </p>
            </div>
          </div>

          <div className="space-y-3.5 text-sm leading-relaxed text-stone-700">
            <div className="rounded-xl bg-stone-50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-900">
                <Users className="h-4 w-4 text-amber-700" />
                Who we are
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                A close-knit circle of roughly 20 curious folks from PCMC and Pune who prefer
                real-table conversations over endless online feeds.
              </p>
            </div>

            <div className="rounded-xl bg-stone-50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-900">
                <Sparkles className="h-4 w-4 text-amber-700" />
                What we do
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                We meet in small capped groups for rapid &amp; blitz <strong>chess</strong>,
                shared <strong>book reading</strong> circles, open <strong>discussions</strong>,
                and structured <strong>debates</strong>—split across 2 venues in PCMC and 2 venues
                in Pune.
              </p>
            </div>

            <div className="rounded-xl bg-stone-50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-900">
                <Compass className="h-4 w-4 text-amber-700" />
                What we intend to do next
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                Grow our weekend chess ladders, publish seasonal reading &amp; debate archives,
                and connect this PWA to a dedicated Spring Boot + PostgreSQL backend for persistent
                club history.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-800">
                <MapPin className="h-4 w-4 text-stone-500" />
                Current Meetup Locations (2 PCMC · 2 Pune)
              </div>
              <ul className="mt-2 space-y-1 text-xs text-stone-600">
                <li>• Pimpri Central Library, Pimpri (PCMC)</li>
                <li>• Bird Valley Pavilion, Chinchwad (PCMC)</li>
                <li>• FC Road Book Café, Shivajinagar (Pune)</li>
                <li>• Bhandarkar Courtyard, Deccan (Pune)</li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('signin')}
            className="w-full rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            Sign In or Join Politburos →
          </button>
        </section>
      ) : activeTab === 'register' ? (
        <section className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-stone-200 bg-white p-1.5">
            <button
              type="button"
              onClick={() => setRegisterMode('member')}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                registerMode === 'member'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Join as Member (Gmail)
            </button>
            <button
              type="button"
              onClick={() => setRegisterMode('host')}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                registerMode === 'host'
                  ? 'bg-amber-700 text-white'
                  : 'text-stone-600 hover:bg-amber-50 hover:text-amber-900'
              }`}
            >
              Apply as Host
            </button>
          </div>

          {registerMode === 'member' ? (
            <form
              onSubmit={(e) => void handleMemberRegister(e)}
              noValidate
              className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-stone-900">
                    New Member Registration
                  </h2>
                  <p className="text-xs text-stone-500">
                    Friends can join instantly using a valid @gmail.com address.
                  </p>
                </div>
              </div>

              {memberSubmitError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                >
                  {memberSubmitError}
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="member-name"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Full Name
                </label>
                <input
                  id="member-name"
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Omkar Deshpande"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
                {memberErrors.name ? (
                  <p className="mt-1 text-xs text-rose-700">{memberErrors.name}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="member-email"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Gmail Address
                </label>
                <input
                  id="member-email"
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
                {memberErrors.email ? (
                  <p className="mt-1 text-xs text-rose-700">{memberErrors.email}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-stone-500">
                    Only @gmail.com addresses are accepted for member sign-ups.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="member-bio"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Interests (optional)
                </label>
                <input
                  id="member-bio"
                  type="text"
                  value={memberBio}
                  onChange={(e) => setMemberBio(e.target.value)}
                  placeholder="e.g. Rapid chess, sci-fi books, urban policy"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={registeringMember}
                className="w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60"
              >
                {registeringMember ? 'Creating member login…' : 'Create Member Login & Enter'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => void handleHostApply(e)}
              noValidate
              className="space-y-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Crown className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-stone-900">
                    Apply to Become a Host
                  </h2>
                  <p className="text-xs text-stone-500">
                    Submit your details and one-page statement for Admin approval.
                  </p>
                </div>
              </div>

              {hostSubmittedMessage ? (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{hostSubmittedMessage}</span>
                </div>
              ) : null}

              {hostSubmitError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                >
                  {hostSubmitError}
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="host-name"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Full Name
                </label>
                <input
                  id="host-name"
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                />
                {hostErrors.name ? (
                  <p className="mt-1 text-xs text-rose-700">{hostErrors.name}</p>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="host-email"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Email Address
                  </label>
                  <input
                    id="host-email"
                    type="email"
                    value={hostEmail}
                    onChange={(e) => setHostEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                  {hostErrors.email ? (
                    <p className="mt-1 text-xs text-rose-700">{hostErrors.email}</p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="host-phone"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Phone Number
                  </label>
                  <input
                    id="host-phone"
                    type="tel"
                    value={hostPhone}
                    onChange={(e) => setHostPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                  {hostErrors.phone ? (
                    <p className="mt-1 text-xs text-rose-700">{hostErrors.phone}</p>
                  ) : null}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-stone-700">
                  Host Role You Are Applying For
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {HOST_TRACK_OPTIONS.map((option) => {
                    const selected = hostTrack === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setHostTrack(option.value)}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          selected
                            ? 'border-amber-700 bg-amber-50 text-amber-950'
                            : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <div className="text-xs font-bold">{option.label}</div>
                        <div className="mt-0.5 text-[10px] text-stone-500">
                          {option.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {hostErrors.hostTrack ? (
                  <p className="mt-1 text-xs text-rose-700">{hostErrors.hostTrack}</p>
                ) : null}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="host-bio"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    One-Page Bio (Why You Fit This Host Role)
                  </label>
                  <span
                    className={`text-[11px] font-semibold ${
                      bioCharCount >= MIN_HOST_BIO_CHARS
                        ? 'text-emerald-700'
                        : 'text-stone-500'
                    }`}
                  >
                    {bioCharCount}/{MIN_HOST_BIO_CHARS} chars · {bioWordCount} words
                  </span>
                </div>

                <textarea
                  id="host-bio"
                  rows={8}
                  value={hostBio}
                  onChange={(e) => setHostBio(e.target.value)}
                  placeholder="Share your background in chess, reading circles, or debates, how you would structure a 90-minute session, and why you are a great fit to host for Politburos…"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 focus:border-stone-900 focus:outline-none"
                />

                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className={`h-full transition-all ${
                      bioCharCount >= MIN_HOST_BIO_CHARS
                        ? 'bg-emerald-600'
                        : 'bg-amber-600'
                    }`}
                    style={{ width: `${bioProgress}%` }}
                  />
                </div>

                {hostErrors.bio ? (
                  <p className="mt-1 text-xs text-rose-700">{hostErrors.bio}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-stone-500">
                    Minimum {MIN_HOST_BIO_CHARS} characters required for admin review.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submittingHostApp}
                className="w-full rounded-xl bg-amber-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-800 disabled:opacity-60"
              >
                {submittingHostApp ? 'Submitting application…' : 'Submit Host Application'}
              </button>
            </form>
          )}
        </section>
      ) : activeTab === 'admin' ? (
        <form
          onSubmit={(e) => void handleAdminSignIn(e)}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-800">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">Admin Login</h2>
              <p className="text-xs text-stone-500">
                Review and approve pending Host applications.
              </p>
            </div>
          </div>

          {adminError ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              {adminError}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="admin-passcode"
              className="block text-xs font-semibold text-stone-700"
            >
              Admin Passcode
            </label>
            <div className="relative mt-1">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="admin-passcode"
                type="password"
                value={adminPasscode}
                onChange={(e) => setAdminPasscode(e.target.value)}
                placeholder="Enter admin passcode"
                className="w-full rounded-xl border border-stone-200 py-2.5 pl-10 pr-4 text-sm text-stone-900 focus:border-indigo-700 focus:outline-none"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-stone-500">
              Demo admin passcode: <code className="rounded bg-stone-100 px-1 py-0.5">{ADMIN_DEMO_PASSCODE}</code>
            </p>
          </div>

          <button
            type="submit"
            disabled={signingInAdmin}
            className="w-full rounded-xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-60"
          >
            {signingInAdmin ? 'Verifying…' : 'Sign In as Admin'}
          </button>
        </form>
      ) : (
        <>
          <form
            onSubmit={(e) => void handleEmailSignIn(e)}
            className="mb-5 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-2xs"
          >
            <label
              htmlFor="email-signin"
              className="block text-xs font-semibold text-stone-700"
            >
              Sign in with registered Gmail / Email
            </label>
            <div className="mt-2 flex gap-2">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="email-signin"
                  type="email"
                  value={emailLogin}
                  onChange={(e) => setEmailLogin(e.target.value)}
                  placeholder="friend@gmail.com"
                  className="w-full rounded-xl border border-stone-200 py-2 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
              >
                Sign In
              </button>
            </div>
            {emailLoginError ? (
              <p className="mt-1.5 text-xs text-rose-700">{emailLoginError}</p>
            ) : null}
          </form>

          <div className="relative mb-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Or pick a sample user by name, email, or interest…"
              aria-label="Search sample users"
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          </div>

          {loading ? (
            <LoadingState message="Loading club roster…" />
          ) : error ? (
            <ErrorState message={error} onRetry={() => void loadUsers()} />
          ) : (
            <div className="space-y-6">
              {hosts.length > 0 ? (
                <section aria-labelledby="hosts-heading">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h2
                      id="hosts-heading"
                      className="text-xs font-semibold uppercase tracking-wider text-amber-800"
                    >
                      Hosts ({hosts.length})
                    </h2>
                    <span className="text-xs text-stone-500">Can manage events &amp; RSVPs</span>
                  </div>
                  <div className="space-y-2">
                    {hosts.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        disabled={submittingId !== null}
                        onClick={() => void handleSelectUser(user.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-3.5 text-left shadow-2xs transition hover:border-amber-400 hover:bg-amber-50/40 active:scale-[0.99] disabled:opacity-60"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                            <Crown className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-semibold text-stone-900">
                                {user.name}
                              </span>
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                                {user.hostTrack ? `${user.hostTrack} Host` : 'Host'}
                              </span>
                            </div>
                            {user.bio ? (
                              <p className="truncate text-xs text-stone-500">{user.bio}</p>
                            ) : null}
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-amber-800">
                          {submittingId === user.id ? 'Signing in…' : 'Enter →'}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {members.length > 0 ? (
                <section aria-labelledby="members-heading">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h2
                      id="members-heading"
                      className="text-xs font-semibold uppercase tracking-wider text-stone-500"
                    >
                      Members ({members.length})
                    </h2>
                    <span className="text-xs text-stone-500">Can browse &amp; RSVP</span>
                  </div>
                  <div className="space-y-2">
                    {members.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        disabled={submittingId !== null}
                        onClick={() => void handleSelectUser(user.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 text-left shadow-2xs transition hover:border-stone-400 hover:bg-stone-50 active:scale-[0.99] disabled:opacity-60"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-600">
                            <UserIcon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-semibold text-stone-900">
                                {user.name}
                              </span>
                              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                                Member
                              </span>
                            </div>
                            {user.bio ? (
                              <p className="truncate text-xs text-stone-500">{user.bio}</p>
                            ) : null}
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-stone-700">
                          {submittingId === user.id ? 'Signing in…' : 'Enter →'}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {hosts.length === 0 && members.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center text-sm text-stone-500">
                  No sample users match “{query}”.
                </p>
              ) : null}

              <div className="pt-2 text-center">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => void handleResetDemo()}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-stone-500 transition hover:bg-stone-200/60 hover:text-stone-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {resetting ? 'Resetting demo data…' : 'Reset seeded demo data'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
