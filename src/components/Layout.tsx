import {
  CalendarCheck2,
  CalendarDays,
  LogOut,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const isHost = currentUser?.role === 'HOST';
  const isAdmin = currentUser?.role === 'ADMIN';
  const hasThirdTab = isHost || isAdmin;

  const roleBadgeClass = isAdmin
    ? 'bg-indigo-100 text-indigo-900'
    : isHost
      ? 'bg-amber-100 text-amber-900'
      : 'bg-stone-100 text-stone-700';

  const roleLabel = isAdmin ? 'Admin' : isHost ? 'Host' : 'Member';

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-[#faf8f5]">
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#faf8f5]/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-stone-900 text-sm text-amber-300"
              >
                ♞
              </span>
              <span className="text-base font-bold tracking-tight text-stone-900">
                Politburos
              </span>
            </div>
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-xs shadow-2xs">
                <span className="max-w-[110px] truncate font-medium text-stone-800">
                  {currentUser.name}
                </span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleBadgeClass}`}
                >
                  {roleLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                title="Switch user"
                aria-label="Switch user"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>
      </header>

      <main className="flex-1 px-4 pb-24 pt-4">
        <Outlet />
      </main>

      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-1/2 z-20 w-full max-w-lg -translate-x-1/2 border-t border-stone-200 bg-white/95 px-3 py-1.5 backdrop-blur"
      >
        <div className={`grid gap-1 ${hasThirdTab ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <NavLink
            to="/events"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-xs font-medium transition ${
                isActive
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }`
            }
          >
            <CalendarDays className="h-4 w-4" />
            <span>Events</span>
          </NavLink>

          <NavLink
            to="/my-events"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-xs font-medium transition ${
                isActive
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }`
            }
          >
            <CalendarCheck2 className="h-4 w-4" />
            <span>My Events</span>
          </NavLink>

          {isHost ? (
            <NavLink
              to="/host"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-xs font-medium transition ${
                  isActive
                    ? 'bg-amber-700 text-white'
                    : 'text-stone-600 hover:bg-amber-50 hover:text-amber-900'
                }`
              }
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Host</span>
            </NavLink>
          ) : null}

          {isAdmin ? (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-700 text-white'
                    : 'text-stone-600 hover:bg-indigo-50 hover:text-indigo-900'
                }`
              }
            >
              <UserCog className="h-4 w-4" />
              <span>Admin</span>
            </NavLink>
          ) : null}
        </div>
      </nav>
    </div>
  );
}
