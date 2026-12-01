import { useEffect, useState } from 'react';
import AlertBanner from '../components/AlertBanner';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';
import { useAuth } from '../context/authContext';
import { readingsApi } from '../services/api';
import {
  formatDisplayDate,
  getTodayDateString,
  SLOT_OPTIONS,
} from '../utils/readings';

export default function DashboardPage() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [queryState, setQueryState] = useState({
    key: '',
    readings: [],
    error: '',
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const requestKey = `${selectedDate}:${refreshNonce}`;

  useEffect(() => {
    let active = true;
    readingsApi
      .list(selectedDate)
      .then((readings) => {
        if (active) setQueryState({ key: requestKey, readings, error: '' });
      })
      .catch((err) => {
        if (active) setQueryState({ key: requestKey, readings: [], error: err.message });
      });

    return () => {
      active = false;
    };
  }, [selectedDate, requestKey]);

  const loading = queryState.key !== requestKey;
  const readings = queryState.readings;
  const loadError = actionError || queryState.error;

  const usedSlots = new Set(readings.map((r) => r.slot));
  const firstOpenSlot =
    SLOT_OPTIONS.find((opt) => !usedSlots.has(opt.value))?.value ?? 'MORNING';

  const openAddForm = () => {
    setEditingReading(null);
    setFormError('');
    setNotice('');
    setFormOpen(true);
  };

  const openEditForm = (reading) => {
    setEditingReading(reading);
    setFormError('');
    setNotice('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingReading(null);
    setFormError('');
  };

  const handleSave = async (payload) => {
    setFormError('');
    setActionError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (editingReading) {
        await readingsApi.update(editingReading.id, payload);
        setNotice('Reading updated.');
      } else {
        await readingsApi.create(payload);
        setNotice('Reading saved.');
      }

      closeForm();
      if (payload.date && payload.date !== selectedDate) {
        setSelectedDate(payload.date);
      } else {
        setRefreshNonce((n) => n + 1);
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reading) => {
    setNotice('');
    setActionError('');
    setDeletingId(reading.id);
    try {
      await readingsApi.remove(reading.id);
      setNotice('Reading deleted.');
      setRefreshNonce((n) => n + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="paper-sheet p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2c5e4f]">
            Daily Logbook
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#221f1b] mt-0.5">
            Hello, {user?.name}
          </h1>
          <p className="text-sm text-[#655e54] mt-1">
            Viewing entries for{' '}
            <span className="font-semibold text-[#221f1b]">
              {formatDisplayDate(selectedDate)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            aria-label="Select logbook date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className="paper-input w-auto font-mono-num text-sm"
          />
          {selectedDate !== getTodayDateString() && (
            <button
              type="button"
              onClick={() => setSelectedDate(getTodayDateString())}
              className="paper-btn text-sm"
            >
              Today
            </button>
          )}
          <button
            type="button"
            onClick={openAddForm}
            className="paper-btn paper-btn-primary text-sm"
          >
            + Add reading
          </button>
        </div>
      </section>

      <section className="paper-sheet p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="font-mono-num text-xl font-bold text-[#221f1b]">
            {readings.length} of 4
          </span>
          <span className="text-sm text-[#655e54]">readings logged for this date</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SLOT_OPTIONS.map((slot) => {
            const filled = usedSlots.has(slot.value);
            return (
              <span
                key={slot.value}
                className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
                  filled
                    ? 'bg-[#e6f0ec] border-[#b7d3c8] text-[#214a3e]'
                    : 'bg-[#f9f5ec] border-[#d8cebe] text-[#655e54]'
                }`}
              >
                {filled ? '✓ ' : ''}
                {slot.label}
              </span>
            );
          })}
        </div>
      </section>

      <AlertBanner tone="success" message={notice} />
      <AlertBanner tone="error" message={loadError} />

      {formOpen && (
        <ReadingForm
          key={editingReading ? `edit-${editingReading.id}` : `new-${selectedDate}`}
          initialReading={editingReading}
          defaultDate={selectedDate}
          defaultSlot={firstOpenSlot}
          onSubmit={handleSave}
          onCancel={closeForm}
          submitting={submitting}
          error={formError}
        />
      )}

      <section className="paper-sheet overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece3d5] bg-[#faf6ee] flex items-center justify-between">
          <h2 className="text-base font-bold text-[#221f1b]">Recorded readings</h2>
          <span className="font-mono-num text-xs text-[#655e54]">
            {selectedDate}
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-[#655e54]">
            Loading readings...
          </div>
        ) : readings.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-base font-semibold text-[#221f1b]">
              No readings logged for {formatDisplayDate(selectedDate)}
            </p>
            <p className="text-sm text-[#655e54]">
              Add up to four readings (Morning, After breakfast, After lunch, After dinner).
            </p>
            {!formOpen && (
              <button
                type="button"
                onClick={openAddForm}
                className="paper-btn paper-btn-primary text-sm"
              >
                Add first reading
              </button>
            )}
          </div>
        ) : (
          <ReadingList
            readings={readings}
            onEdit={openEditForm}
            onDelete={handleDelete}
            deletingId={deletingId}
          />
        )}
      </section>
    </div>
  );
}
