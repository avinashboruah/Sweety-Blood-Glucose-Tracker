import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import DailySlotList from '../components/DailySlotList';
import GlucoseTrendChart from '../components/GlucoseTrendChart';
import ReadingForm from '../components/ReadingForm';
import StatCards from '../components/StatCards';
import { useAuth } from '../context/authContext';
import { readingsApi, reportsApi } from '../services/api';
import {
  computeDailyStats,
  formatDisplayDate,
  formatMonthYear,
  getGreeting,
  getMonthEndDateString,
  getTodayDateString,
  SLOT_OPTIONS,
} from '../utils/readings';

export default function DashboardPage() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [refreshNonce, setRefreshNonce] = useState(0);

  const [dailyState, setDailyState] = useState({
    key: '',
    readings: [],
    error: '',
  });

  const [monthlyState, setMonthlyState] = useState({
    key: '',
    report: null,
    error: '',
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [preferredSlot, setPreferredSlot] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const dailyRequestKey = `${selectedDate}:${refreshNonce}`;
  const selectedMonthEnd = getMonthEndDateString(selectedDate);
  const monthlyRequestKey = `${selectedMonthEnd}:${refreshNonce}`;

  useEffect(() => {
    let active = true;
    readingsApi
      .list(selectedDate)
      .then((readings) => {
        if (active) setDailyState({ key: dailyRequestKey, readings, error: '' });
      })
      .catch((err) => {
        if (active) setDailyState({ key: dailyRequestKey, readings: [], error: err.message });
      });

    return () => {
      active = false;
    };
  }, [selectedDate, dailyRequestKey]);

  useEffect(() => {
    let active = true;
    reportsApi
      .get('month-to-date', selectedMonthEnd)
      .then((report) => {
        if (active) setMonthlyState({ key: monthlyRequestKey, report, error: '' });
      })
      .catch((err) => {
        if (active) setMonthlyState({ key: monthlyRequestKey, report: null, error: err.message });
      });

    return () => {
      active = false;
    };
  }, [selectedMonthEnd, monthlyRequestKey]);

  const dailyLoading = dailyState.key !== dailyRequestKey;
  const monthlyLoading = monthlyState.key !== monthlyRequestKey;
  const readings = dailyState.readings;
  const loadError = actionError || dailyState.error;
  const monthlyReport = monthlyState.report;

  const stats = computeDailyStats(readings);
  const usedSlots = new Set(readings.map((r) => r.slot));
  const firstOpenSlot =
    SLOT_OPTIONS.find((opt) => !usedSlots.has(opt.value))?.value ?? 'MORNING';

  const statItems = [
    {
      label: 'Average glucose',
      value: stats.count > 0 ? stats.average : null,
      unit: 'mg/dL',
      hint: stats.count > 0 ? 'Selected date mean' : 'No readings yet',
    },
    {
      label: 'Highest reading',
      value: stats.count > 0 ? stats.highest : null,
      unit: 'mg/dL',
      hint: stats.count > 0 ? 'Peak value today' : 'No readings yet',
    },
    {
      label: 'Lowest reading',
      value: stats.count > 0 ? stats.lowest : null,
      unit: 'mg/dL',
      hint: stats.count > 0 ? 'Minimum value today' : 'No readings yet',
    },
    {
      label: 'Total readings',
      value: stats.count > 0 ? `${stats.count} / 4` : null,
      unit: '',
      hint:
        stats.count === 0
          ? '0 of 4 daily slots'
          : `${4 - stats.count} slot${4 - stats.count === 1 ? '' : 's'} open`,
    },
  ];

  const openAddForm = (slot = null) => {
    setEditingReading(null);
    setPreferredSlot(slot);
    setFormError('');
    setNotice('');
    setFormOpen(true);
  };

  const openEditForm = (reading) => {
    setEditingReading(reading);
    setPreferredSlot(null);
    setFormError('');
    setNotice('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingReading(null);
    setPreferredSlot(null);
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
      {/* Welcome & Date Controls */}
      <section className="paper-sheet p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2c5e4f]">
            Personal Glucose Logbook
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#221f1b]">
            {getGreeting()}, {user?.name}
          </h1>
          <p className="text-sm text-[#655e54]">
            Logbook date:{' '}
            <span className="font-semibold text-[#221f1b]">
              {formatDisplayDate(selectedDate)}
            </span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <input
            type="date"
            aria-label="Select logbook date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className="paper-input w-full sm:w-auto font-mono-num text-sm"
          />
          {selectedDate !== getTodayDateString() && (
            <button
              type="button"
              onClick={() => setSelectedDate(getTodayDateString())}
              className="paper-btn w-full sm:w-auto text-sm"
            >
              Today
            </button>
          )}
          <button
            type="button"
            onClick={() => openAddForm()}
            className="paper-btn paper-btn-primary w-full sm:w-auto text-sm"
          >
            + Add reading
          </button>
        </div>
      </section>

      {/* Daily Statistics (4 Cards) */}
      <StatCards items={statItems} />

      <AlertBanner tone="success" message={notice} />
      <AlertBanner tone="error" message={loadError} />

      {formOpen && (
        <ReadingForm
          key={
            editingReading
              ? `edit-${editingReading.id}`
              : `new-${selectedDate}-${preferredSlot ?? firstOpenSlot}`
          }
          initialReading={editingReading}
          defaultDate={selectedDate}
          defaultSlot={preferredSlot ?? firstOpenSlot}
          onSubmit={handleSave}
          onCancel={closeForm}
          submitting={submitting}
          error={formError}
        />
      )}

      {/* Main Workspace Grid: Daily 4-Slot Logbook + Monthly Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="paper-sheet overflow-hidden lg:col-span-7">
          <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece3d5] bg-[#faf6ee] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#221f1b]">
                Daily readings
              </h2>
              <p className="text-xs text-[#655e54]">
                Four daily check-ins for {formatDisplayDate(selectedDate)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAddForm()}
              className="paper-btn text-xs py-1.5 px-3"
            >
              + Add reading
            </button>
          </div>

          {dailyLoading ? (
            <div className="p-8 text-center text-sm text-[#655e54]">
              Loading daily readings...
            </div>
          ) : (
            <DailySlotList
              readings={readings}
              onAddSlot={(slot) => openAddForm(slot)}
              onEdit={openEditForm}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          )}
        </section>

        <section className="paper-sheet overflow-hidden lg:col-span-5">
          <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece3d5] bg-[#faf6ee] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#221f1b]">
                Monthly overview
              </h2>
              <p className="text-xs text-[#655e54]">
                {formatMonthYear(selectedDate)}
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-[#2c5e4f] hover:text-[#214a3e] underline underline-offset-2"
            >
              View full reports →
            </Link>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            <AlertBanner tone="error" message={monthlyState.error} />

            {monthlyLoading ? (
              <div className="py-12 text-center text-sm text-[#655e54]">
                Loading monthly trend...
              </div>
            ) : monthlyReport && monthlyReport.count > 0 ? (
              <>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="paper-sheet-flat p-2.5">
                    <p className="text-[11px] uppercase tracking-wider text-[#655e54]">
                      Month avg
                    </p>
                    <p className="font-mono-num text-base font-bold text-[#221f1b] mt-0.5">
                      {monthlyReport.average}{' '}
                      <span className="text-[11px] font-normal text-[#655e54]">
                        mg/dL
                      </span>
                    </p>
                  </div>
                  <div className="paper-sheet-flat p-2.5">
                    <p className="text-[11px] uppercase tracking-wider text-[#655e54]">
                      Range
                    </p>
                    <p className="font-mono-num text-base font-bold text-[#221f1b] mt-0.5">
                      {monthlyReport.lowest}–{monthlyReport.highest}
                    </p>
                  </div>
                  <div className="paper-sheet-flat p-2.5">
                    <p className="text-[11px] uppercase tracking-wider text-[#655e54]">
                      Logged
                    </p>
                    <p className="font-mono-num text-base font-bold text-[#221f1b] mt-0.5">
                      {monthlyReport.count}
                    </p>
                  </div>
                </div>

                <GlucoseTrendChart
                  trend={monthlyReport.trend}
                  embedded
                  heightClass="h-60"
                />
              </>
            ) : (
              <div className="py-10 px-4 text-center space-y-2 paper-sheet-flat">
                <p className="text-sm font-semibold text-[#221f1b]">
                  No readings in {formatMonthYear(selectedDate)}
                </p>
                <p className="text-xs text-[#655e54]">
                  Log readings for this month to see your daily glucose trend line here.
                </p>
                <div className="pt-1">
                  <Link
                    to="/reports"
                    className="inline-block text-xs font-semibold text-[#2c5e4f] underline underline-offset-2"
                  >
                    Explore all reports →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
