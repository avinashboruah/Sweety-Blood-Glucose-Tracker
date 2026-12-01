const TONE_STYLES = {
  error: 'bg-[#fbece9] border-[#dfb2ab] text-[#8f2e21]',
  success: 'bg-[#e6f0ec] border-[#b7d3c8] text-[#214a3e]',
  info: 'bg-[#fdf4e3] border-[#e7cfa1] text-[#7c4e0d]',
};

export default function AlertBanner({ tone = 'error', message }) {
  if (!message) return null;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border px-3.5 py-2.5 text-sm font-medium ${TONE_STYLES[tone]}`}
    >
      {message}
    </div>
  );
}
