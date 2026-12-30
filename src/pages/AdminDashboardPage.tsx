import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Mail, Phone, ShieldCheck, XCircle } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAuth } from '../context/AuthContext';
import { communityService } from '../services/communityService';
import type { HostApplication } from '../types';

type AppFilter = 'PENDING' | 'ALL';

const TRACK_LABELS: Record<HostApplication['hostTrack'], string> = {
  chess: 'Chess Host',
  reading: 'Reading Host',
  debate: 'Debate Host',
};

export function AdminDashboardPage() {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState<HostApplication[]>([]);
  const [filter, setFilter] = useState<AppFilter>('PENDING');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});

  const loadApplications = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const data = await communityService.getHostApplications(currentUser.id);
      setApplications(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load host applications.'
      );
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  async function handleApprove(applicationId: string) {
    if (!currentUser) return;
    setBusyId(applicationId);
    setActionError(null);
    try {
      const updated = await communityService.approveHostApplication(
        applicationId,
        currentUser.id
      );
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? updated : a))
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not approve host application.'
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(applicationId: string) {
    if (!currentUser) return;
    setBusyId(applicationId);
    setActionError(null);
    try {
      const updated = await communityService.rejectHostApplication(
        applicationId,
        currentUser.id,
        rejectNotes[applicationId]
      );
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? updated : a))
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not reject host application.'
      );
    } finally {
      setBusyId(null);
    }
  }

  const pendingCount = applications.filter((a) => a.status === 'PENDING').length;
  const visibleApps =
    filter === 'PENDING'
      ? applications.filter((a) => a.status === 'PENDING')
      : applications;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-stone-900">
            Admin Approval Queue
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            Review host applications for Chess, Reading, and Debate.
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-900">
          {pendingCount} pending
        </span>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setFilter('PENDING')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            filter === 'PENDING'
              ? 'bg-indigo-700 text-white'
              : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
          }`}
        >
          Pending ({pendingCount})
        </button>
        <button
          type="button"
          onClick={() => setFilter('ALL')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            filter === 'ALL'
              ? 'bg-indigo-700 text-white'
              : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
          }`}
        >
          All Applications ({applications.length})
        </button>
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
        <LoadingState message="Loading host applications…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadApplications()} />
      ) : visibleApps.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title={
            filter === 'PENDING'
              ? 'No pending host applications'
              : 'No host applications yet'
          }
          description="New applications submitted on the Register tab will appear here for your approval."
        />
      ) : (
        <div className="space-y-4">
          {visibleApps.map((app) => {
            const isPending = app.status === 'PENDING';
            const statusClass =
              app.status === 'APPROVED'
                ? 'bg-emerald-100 text-emerald-900'
                : app.status === 'REJECTED'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-900';

            return (
              <article
                key={app.id}
                className="space-y-3.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-stone-900">{app.name}</h2>
                    <span className="mt-1 inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                      {TRACK_LABELS[app.hostTrack]}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}
                  >
                    {app.status}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-stone-600">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-stone-400" />
                    <span>{app.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-stone-400" />
                    <span>{app.phone}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-stone-50 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    One-Page Statement of Fit
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-stone-700">
                    {app.bio}
                  </p>
                </div>

                {app.reviewNote ? (
                  <p className="text-xs text-rose-800">
                    Review note: {app.reviewNote}
                  </p>
                ) : null}

                {isPending ? (
                  <div className="space-y-2.5 border-t border-stone-100 pt-3">
                    <input
                      type="text"
                      value={rejectNotes[app.id] ?? ''}
                      onChange={(e) =>
                        setRejectNotes((prev) => ({
                          ...prev,
                          [app.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional note (if rejecting)…"
                      aria-label={`Review note for ${app.name}`}
                      className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void handleApprove(app.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {busyId === app.id ? 'Saving…' : 'Approve Host'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void handleReject(app.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:opacity-60"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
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
