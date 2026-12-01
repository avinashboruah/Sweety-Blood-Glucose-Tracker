import { Link } from 'react-router-dom';
import AlertBanner from './AlertBanner';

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
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md paper-stack">
        <div className="paper-sheet p-7 sm:p-8 space-y-5">
          <div className="space-y-1 border-b border-[#ece3d5] pb-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2c5e4f]">
              Sweety Glucose Tracker
            </p>
            <h1 className="text-2xl font-bold text-[#221f1b]">{title}</h1>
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
  );
}
