import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from './StateViews';

export function RequireAuth() {
  const { currentUser, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg items-center justify-center px-4">
        <div className="w-full">
          <LoadingState message="Restoring your club session…" />
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export function RequireHost() {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role !== 'HOST') {
    return (
      <div className="rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-stone-900">Host Access Only</h1>
        <p className="mt-1.5 text-sm text-stone-600">
          You are currently signed in as a{' '}
          <span className="font-semibold">
            {currentUser.role === 'ADMIN' ? 'Club Admin' : 'Member'}
          </span>
          . Only approved Hosts can open host management pages.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            to="/events"
            className="inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800"
          >
            Back to Upcoming Events
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

export function RequireAdmin() {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role !== 'ADMIN') {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-800">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-stone-900">Admin Access Only</h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Only the Politburos Admin can review and approve host applications.
        </p>
        <div className="mt-5 flex justify-center">
          <Link
            to="/events"
            className="inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800"
          >
            Back to Upcoming Events
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
