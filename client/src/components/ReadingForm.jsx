import { useState } from 'react';
import AlertBanner from './AlertBanner';
import { getTodayDateString, SLOT_OPTIONS } from '../utils/readings';

export default function ReadingForm({
  initialReading = null,
  defaultDate = getTodayDateString(),
  defaultSlot = 'MORNING',
  onSubmit,
  onCancel,
  submitting,
  error,
}) {
  const isEditing = Boolean(initialReading);

  const [date, setDate] = useState(initialReading?.date ?? defaultDate);
  const [slot, setSlot] = useState(initialReading?.slot ?? defaultSlot);
  const [value, setValue] = useState(
    initialReading?.value !== undefined ? String(initialReading.value) : ''
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ date, slot, value });
  };

  return (
    <section className="paper-sheet p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-[#ece3d5] pb-3">
        <div>
          <h2 className="text-lg font-bold text-[#221f1b]">
            {isEditing ? 'Edit reading' : 'Log a new reading'}
          </h2>
          <p className="text-xs text-[#655e54]">
            Whole-number glucose in mg/dL (40–600), up to 4 slots per day.
          </p>
        </div>
      </div>

      <AlertBanner tone="error" message={error} />

      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-[#3b352e]">Date</span>
          <input
            type="date"
            name="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="paper-input font-mono-num"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-[#3b352e]">Time slot</span>
          <select
            name="slot"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
            className="paper-input"
          >
            {SLOT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-[#3b352e]">
            Glucose (mg/dL)
          </span>
          <input
            type="text"
            inputMode="decimal"
            name="value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 110"
            className="paper-input font-mono-num"
          />
        </label>

        <div className="sm:col-span-3 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-2 border-t border-[#ece3d5]">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="paper-btn w-full sm:w-auto"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="paper-btn paper-btn-primary w-full sm:w-auto"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save changes' : 'Save reading'}
          </button>
        </div>
      </form>
    </section>
  );
}
