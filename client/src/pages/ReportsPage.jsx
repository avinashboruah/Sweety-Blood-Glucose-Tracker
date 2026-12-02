import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import GlucoseTrendChart from '../components/GlucoseTrendChart';
import ReadingList from '../components/ReadingList';
import StatCards from '../components/StatCards';
import { reportsApi } from '../services/api';
import {
  formatDisplayDate,
  getGlucoseStatus,
  getTodayDateString,
} from '../utils/readings';

const REPORT_TABS = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month-to-date' },
  { id: 'monthly', label: 'Previous month' },
];

const BAND_BUCKETS = [
  { key: 'Target', label: 'In target (70–140 mg/dL)', bar: 'bg-[#2c5e4f]' },
  { key: 'Elevated', label: 'Elevated (> 140 mg/dL)', bar: 'bg-[#a63a2b]' },
  { key: 'Low', label: 'Low (< 70 mg/dL)', bar: 'bg-[#9c6515]' },
];

function DailyDistributionCard({ readings, date }) {
  const counts = { Target: 0, Elevated: 0, Low: 0 };
  for (const r of readings) {
    counts[getGlucoseStatus(r.value).label] += 1;
  }
  const total = readings.length || 1;

  return (
    <section className="paper-sheet overflow-hidden lg:col-span-5">
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece3d5] bg-[#faf6ee] flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#221f1b]">
            Glucose distribution
          </h2>
          <p className="text-xs text-[#655e54]">
            Breakdown for {formatDisplayDate(date)}
          </p>
        </div>
        <Link
          to="/dashboard"
          className="text-xs font-semibold text-[#2c5e4f] hover:text-[#214a3e] underline underline-offset-2"
        >
          Manage on Dashboard →
        </Link>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {BAND_BUCKETS.map((bucket) => {
          const count = counts[bucket.key];
          const pct = Math.round((count / total) * 100);
          return (
            <div key={bucket.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#3b352e]">{bucket.label}</span>
                <span className="font-mono-num text-[#655e54]">
                  {count} ({pct}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#f1eadc] border border-[#e3d9c6] overflow-hidden">
                <div
                  className={`h-full rounded-full ${bucket.bar}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function DailyTrendLedger({ trend }) {
  const ordered = [...trend].reverse();

  return (
    <section className="paper-sheet overflow-hidden lg:col-span-4">
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece3d5] bg-[#faf6ee] flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#221f1b]">Daily breakdown</h2>
          <p className="text-xs text-[#655e54]">
            {ordered.length} {ordered.length === 1 ? 'day' : 'days'} with readings
          </p>
        </div>
      </div>

      <ul className="divide-y divide-[#ece3d5] max-h-96 overflow-y-auto">
        {ordered.map((day) => {
          const status = getGlucoseStatus(day.average);
          return (
            <li
              key={day.date}
              className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#faf6ee] transition-colors"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-[#221f1b]">
                  {formatDisplayDate(day.date)}
                </p>
                <p className="font-mono-num text-xs text-[#655e54]">
                  Range {day.lowest}–{day.highest} · {day.count}{' '}
                  {day.count === 1 ? 'reading' : 'readings'}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${status.tone}`}
                >
                  {status.label}
                </span>
                <p className="font-mono-num text-base font-bold text-[#221f1b]">
                  {day.average}
                  <span className="text-[11px] font-normal text-[#655e54] ml-1">
                    mg/dL
                  </span>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [reportType, setReportType] = useState('daily');
  const [queryState, setQueryState] = useState({
    key: '',
    report: null,
    error: '',
  });

  const requestKey = `${reportType}:${selectedDate}`;

  useEffect(() => {
    let active = true;
    reportsApi
      .get(reportType, selectedDate)
      .then((report) => {
        if (active) setQueryState({ key: requestKey, report, error: '' });
      })
      .catch((err) => {
        if (active) setQueryState({ key: requestKey, report: null, error: err.message });
      });

    return () => {
      active = false;
    };
  }, [reportType, selectedDate, requestKey]);

  const loading = queryState.key !== requestKey;
  const { report, error } = queryState;

  const dateRangeLabel = report?.dateRange
    ? report.dateRange.start === report.dateRange.end
      ? formatDisplayDate(report.dateRange.start)
      : `${formatDisplayDate(report.dateRange.start)} – ${formatDisplayDate(report.dateRange.end)}`
    : formatDisplayDate(selectedDate);

  const statItems = report
    ? [
        {
          label: 'Highest reading',
          value: report.highest,
          unit: 'mg/dL',
          hint: 'Peak value in range',
        },
        {
          label: 'Lowest reading',
          value: report.lowest,
          unit: 'mg/dL',
          hint: 'Minimum value in range',
        },
        {
          label: 'Average reading',
          value: report.average,
          unit: 'mg/dL',
          hint: 'Rounded to 1 decimal',
        },
        {
          label: 'Total readings',
          value: report.count,
          unit: '',
          hint: dateRangeLabel,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <section className="paper-sheet p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2c5e4f]">
            Analytics & Summaries
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#221f1b] mt-0.5">
            Glucose Reports
          </h1>
          <p className="text-sm text-[#655e54] mt-1">
            Date range:{' '}
            <span className="font-semibold text-[#221f1b]">{dateRangeLabel}</span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Report period">
            {REPORT_TABS.map((tab) => {
              const active = reportType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setReportType(tab.id)}
                  className={`paper-btn text-sm ${active ? 'paper-btn-primary' : ''}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="date"
              aria-label="Select report reference date"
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
          </div>
        </div>
      </section>

      <AlertBanner tone="error" message={error} />

      {loading ? (
        <div className="paper-sheet p-10 text-center text-sm text-[#655e54]">
          Calculating report...
        </div>
      ) : report && report.count === 0 ? (
        <section className="paper-sheet p-10 text-center space-y-2">
          <h2 className="text-lg font-bold text-[#221f1b]">
            No readings in this period
          </h2>
          <p className="text-sm text-[#655e54]">
            There are 0 recorded glucose readings for {dateRangeLabel}.
          </p>
          <div className="pt-2">
            <Link
              to="/dashboard"
              className="paper-btn paper-btn-primary text-sm"
            >
              Log a reading on Dashboard
            </Link>
          </div>
        </section>
      ) : report ? (
        <>
          <StatCards items={statItems} />

          {reportType === 'daily' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {Array.isArray(report.readings) && (
                <section className="paper-sheet overflow-hidden lg:col-span-7">
                  <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece3d5] bg-[#faf6ee] flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-[#221f1b]">
                        Daily reading details
                      </h2>
                      <p className="text-xs text-[#655e54]">
                        {formatDisplayDate(report.dateRange.start)}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs text-[#655e54]">
                      {report.count} {report.count === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                  <ReadingList readings={report.readings} />
                </section>
              )}

              <DailyDistributionCard
                readings={report.readings ?? []}
                date={report.dateRange.start}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
                <GlucoseTrendChart trend={report.trend} heightClass="h-80" />
              </div>
              <DailyTrendLedger trend={report.trend ?? []} />
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
