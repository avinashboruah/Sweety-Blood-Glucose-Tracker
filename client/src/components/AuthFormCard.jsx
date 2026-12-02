import { Link } from 'react-router-dom';
import AlertBanner from './AlertBanner';

const LOGBOOK_HIGHLIGHTS = [
  {
    title: 'Four structured daily slots',
    description:
      'Record Morning (fasting), After breakfast, After lunch, and After dinner readings in mg/dL.',
  },
  {
    title: 'Daily & monthly reports',
    description:
      'Review highest, lowest, and 1-decimal averages across daily, month-to-date, and previous-month views.',
  },
  {
    title: 'Private personal logbook',
    description:
      'Every reading and report is scoped strictly to your own authenticated account.',
  },
];

const SLOT_TAGS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export default function AuthFormCard({
  title,
  subtitle,
  error,
  notice,
  onSubmit,
  submitting,
  submitLabel,
  footerText,
  footerLinkText,
  footerTo,
  children,
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 lg:p-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Editorial Logbook Panel (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-6 paper-sheet p-8 xl:p-9 flex-col justify-between gap-8 bg-[#fcf9f2]">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <img src="/favicon.svg" alt="Sweety logo" className="h-10 w-10" />
              <div>
                <p className="font-serif text-xl font-bold leading-none text-[#221f1b]">
                  Sweety
                </p>
                <p className="text-[11px] uppercase tracking-widest text-[#655e54] mt-1">
                  Personal Glucose Logbook
                </p>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-[#ece3d5] pt-6">
              <h2 className="text-3xl font-bold text-[#221f1b] leading-tight">
                Calm, structured daily glucose tracking.
              </h2>
              <p className="text-sm text-[#655e54] leading-relaxed">
                Keep a clear record of your daily readings and spot monthly patterns at a glance.
              </p>
            </div>

            <ul className="space-y-4">
              {LOGBOOK_HIGHLIGHTS.map((item) => (
                <li
                  key={item.title}
                  className="paper-sheet-flat p-4 flex items-start gap-3"
                >
                  <span className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#2c5e4f]" />
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#221f1b]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#655e54] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 border-t border-[#ece3d5] pt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#655e54]">
              Daily Check-In Slots
            </p>
            <div className="flex flex-wrap gap-2">
              {SLOT_TAGS.map((label) => (
                <span
                  key={label}
                  className="text-xs font-medium px-2.5 py-1 rounded-full border border-[#d8cebe] bg-[#fffdf8] text-[#3b352e]"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Auth Form Sheet */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none paper-stack">
          <div className="paper-sheet p-7 sm:p-9 space-y-5">
            <div className="flex items-center gap-2.5 lg:hidden pb-2 border-b border-[#ece3d5]">
              <img src="/favicon.svg" alt="Sweety logo" className="h-8 w-8" />
              <span className="font-serif text-lg font-bold text-[#221f1b]">
                Sweety
              </span>
            </div>

            <div className="space-y-1 border-b border-[#ece3d5] pb-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#2c5e4f]">
                Sweety Glucose Tracker
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#221f1b]">
                {title}
              </h1>
              <p className="text-sm text-[#655e54]">{subtitle}</p>
            </div>

            <AlertBanner tone="success" message={notice} />
            <AlertBanner tone="error" message={error} />

            <form onSubmit={onSubmit} noValidate className="space-y-4">
              {children}

              <button
                type="submit"
                disabled={submitting}
                className="paper-btn paper-btn-primary w-full py-2.5"
              >
                {submitting ? 'Please wait...' : submitLabel}
              </button>
            </form>

            <p className="text-center text-sm text-[#655e54] pt-2 border-t border-[#ece3d5]">
              {footerText}{' '}
              <Link
                to={footerTo}
                className="font-semibold text-[#2c5e4f] underline underline-offset-2 hover:text-[#214a3e]"
              >
                {footerLinkText}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
