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
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#bfd3cb] bg-[#e6f0ec] font-serif text-lg font-bold text-[#2c5e4f]">
                S
              </span>
              <div>
                <p className="font-serif text-lg font-bold leading-none text-[#221f1b]">
                  Sweety
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#655e54]">
                  Glucose Logbook
                </p>
              </div>
            </div>

            <nav className="flex items-center gap-1.5" aria-label="Primary">
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/reports" className={navLinkClass}>
                Reports
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-[#655e54] hidden sm:inline">
              Signed in as <strong className="text-[#221f1b]">{user?.name}</strong>
            </span>
            <button type="button" onClick={logout} className="paper-btn text-xs py-1.5 px-3">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-7">
        <Outlet />
      </main>
    </div>
  );
}
