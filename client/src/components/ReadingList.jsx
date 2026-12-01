import { getGlucoseStatus, SLOT_LABEL_MAP } from '../utils/readings';

export default function ReadingList({
  readings,
  onEdit = null,
  onDelete = null,
  deletingId = null,
}) {
  const showActions = Boolean(onEdit || onDelete);

  return (
    <ul className="divide-y divide-[#ece3d5]">
      {readings.map((reading) => {
        const status = getGlucoseStatus(reading.value);
        const isDeleting = deletingId === reading.id;

        return (
          <li
            key={reading.id}
            className="py-3.5 px-4 sm:px-5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#faf6ee] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center rounded-md border border-[#d8cebe] bg-[#f9f5ec] px-2.5 py-1 text-xs font-semibold text-[#3b352e]">
                {SLOT_LABEL_MAP[reading.slot] ?? reading.slot}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${status.tone}`}
              >
                {status.label}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <p className="font-mono-num text-lg font-semibold text-[#221f1b]">
                {reading.value}{' '}
                <span className="text-xs font-normal text-[#655e54]">mg/dL</span>
              </p>

              {showActions && (
                <div className="flex items-center gap-2">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(reading)}
                      className="paper-btn text-xs py-1 px-2.5"
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => onDelete(reading)}
                      className="paper-btn paper-btn-danger text-xs py-1 px-2.5"
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
