import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/authContext';

const navLinkClass = ({ isActive }) =>
  `px-3.5 py-1.5 rounded-md text-sm font-semibold transition-colors ${
    isActive
      ? 'bg-[#2c5e4f] text-[#fffdf8]'
      : 'text-[#544d44] hover:bg-[#f2ebde]'
  }`;

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[#d8cebe] bg-[#fffdf8]/95 backdrop-blur-xs sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 sm:gap-7">
            <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
              <img
                src="/favicon.svg"
                alt="Sweety logo"
                className="h-9 w-9 shrink-0"
              />
              <div>
                <p className="font-serif text-lg font-bold leading-none text-[#221f1b]">
                  Sweety
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#655e54] mt-0.5">
                  Glucose Logbook
                </p>
              </div>
            </NavLink>

            <nav className="flex items-center gap-1.5" aria-label="Primary">
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/reports" className={navLinkClass}>
                Reports
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-sm font-semibold text-[#221f1b]">
                {user?.name}
              </span>
              <span className="text-xs text-[#655e54]">{user?.email}</span>
            </div>
            <span className="sm:hidden text-xs font-semibold text-[#221f1b]">
              {user?.name}
            </span>
            <button
              type="button"
              onClick={logout}
              className="paper-btn text-xs py-1.5 px-3"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
