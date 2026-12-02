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
    <div className="min-h-screen w-full flex items-center px-4 sm:px-8 lg:px-12 py-6 sm:py-10">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
        {/* Full-width Editorial Logbook Panel (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-7 paper-sheet p-8 xl:p-12 flex-col justify-between gap-8 bg-[#fcf9f2]">
          <div className="space-y-8">
            <div className="flex items-center gap-3.5">
              <img src="/favicon.svg" alt="Sweety logo" className="h-11 w-11" />
              <div>
                <p className="font-serif text-2xl font-bold leading-none text-[#221f1b]">
                  Sweety
                </p>
                <p className="text-xs uppercase tracking-widest text-[#655e54] mt-1">
                  Personal Glucose Logbook
                </p>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#ece3d5] pt-8">
              <h2 className="text-3xl xl:text-4xl font-bold text-[#221f1b] leading-tight">
                Calm, structured daily glucose tracking.
              </h2>
              <p className="text-base text-[#655e54] leading-relaxed max-w-2xl">
                Keep a clear record of your daily readings, monitor post-meal patterns, and inspect monthly trends at a glance.
              </p>
            </div>

            <ul className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              {LOGBOOK_HIGHLIGHTS.map((item) => (
                <li
                  key={item.title}
                  className="paper-sheet-flat p-5 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#2c5e4f]" />
                    <p className="text-sm font-semibold text-[#221f1b]">
                      {item.title}
                    </p>
                  </div>
                  <p className="text-xs text-[#655e54] leading-relaxed">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 border-t border-[#ece3d5] pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#655e54]">
              Daily Check-In Slots
            </p>
            <div className="flex flex-wrap gap-2.5">
              {SLOT_TAGS.map((label) => (
                <span
                  key={label}
                  className="text-xs font-medium px-3 py-1.5 rounded-full border border-[#d8cebe] bg-[#fffdf8] text-[#3b352e]"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Auth Form Sheet */}
        <div className="lg:col-span-5 w-full paper-stack flex">
          <div className="paper-sheet w-full p-6 sm:p-9 xl:p-10 flex flex-col justify-center space-y-5">
            <div className="flex items-center gap-2.5 lg:hidden pb-3 border-b border-[#ece3d5]">
              <img src="/favicon.svg" alt="Sweety logo" className="h-8 w-8" />
              <span className="font-serif text-lg font-bold text-[#221f1b]">
                Sweety
              </span>
            </div>

            <div className="space-y-1.5 border-b border-[#ece3d5] pb-4">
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

            <p className="text-center text-sm text-[#655e54] pt-3 border-t border-[#ece3d5]">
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
