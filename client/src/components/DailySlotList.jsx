import { getGlucoseStatus, SLOT_OPTIONS } from '../utils/readings';

export default function DailySlotList({
  readings,
  onAddSlot,
  onEdit,
  onDelete,
  deletingId = null,
}) {
  const bySlot = new Map(readings.map((r) => [r.slot, r]));

  return (
    <ul className="divide-y divide-[#ece3d5]">
      {SLOT_OPTIONS.map((slot) => {
        const reading = bySlot.get(slot.value);
        const status = reading ? getGlucoseStatus(reading.value) : null;
        const isDeleting = reading && deletingId === reading.id;

        if (!reading) {
          return (
            <li
              key={slot.value}
              className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3 bg-[#fbf8f1]"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#cfc4b2]" />
                  <p className="text-sm font-semibold text-[#544d44]">
                    {slot.label}
                  </p>
                </div>
                <p className="text-xs text-[#7d7468] pl-4.5">
                  Not recorded · {slot.note}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onAddSlot(slot.value)}
                className="paper-btn text-xs py-1.5 px-3"
              >
                + Add reading
              </button>
            </li>
          );
        }

        return (
          <li
            key={slot.value}
            className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#faf6ee] transition-colors"
          >
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-block h-2 w-2 rounded-full bg-[#2c5e4f]" />
                <p className="text-sm font-semibold text-[#221f1b]">
                  {slot.label}
                </p>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${status.tone}`}
                >
                  {status.label}
                </span>
              </div>
              <p className="text-xs text-[#655e54] pl-4.5">{slot.note}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 ml-auto">
              <p className="font-mono-num text-xl font-bold text-[#221f1b]">
                {reading.value}{' '}
                <span className="text-xs font-normal text-[#655e54]">mg/dL</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(reading)}
                  className="paper-btn text-xs py-1 px-2.5"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDelete(reading)}
                  className="paper-btn paper-btn-danger text-xs py-1 px-2.5"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
