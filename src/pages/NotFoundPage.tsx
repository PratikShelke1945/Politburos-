import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg items-center justify-center px-4">
      <div className="w-full rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">404</p>
        <h1 className="mt-1 text-xl font-bold text-stone-900">Page not found</h1>
        <p className="mt-1.5 text-sm text-stone-600">
          That link doesn’t match any club page.
        </p>
        <Link
          to="/events"
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800"
        >
          Go to Events
        </Link>
      </div>
    </div>
  );
}
