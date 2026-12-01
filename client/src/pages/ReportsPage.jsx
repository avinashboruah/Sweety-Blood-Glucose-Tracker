import { useEffect, useState } from 'react';
import AlertBanner from '../components/AlertBanner';
import GlucoseTrendChart from '../components/GlucoseTrendChart';
import ReadingList from '../components/ReadingList';
import { reportsApi } from '../services/api';
import { formatDisplayDate, getTodayDateString } from '../utils/readings';

const REPORT_TABS = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month-to-date' },
  { id: 'monthly', label: 'Previous month' },
];

const STAT_DEFINITIONS = [
  { key: 'highest', label: 'Highest reading', unit: 'mg/dL' },
  { key: 'lowest', label: 'Lowest reading', unit: 'mg/dL' },
  { key: 'average', label: 'Average reading', unit: 'mg/dL' },
  { key: 'count', label: 'Total readings', unit: '' },
];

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

  return (
    <div className="space-y-6">
      <section className="paper-sheet p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2c5e4f]">
            Analytics & Summaries
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#221f1b] mt-0.5">
            Glucose Reports
          </h1>
          <p className="text-sm text-[#655e54] mt-1">
            Range: <span className="font-semibold text-[#221f1b]">{dateRangeLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            aria-label="Select report reference date"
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
        </div>
      </section>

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

      <AlertBanner tone="error" message={error} />

      {loading ? (
        <div className="paper-sheet p-8 text-center text-sm text-[#655e54]">
          Calculating report...
        </div>
      ) : report && report.count === 0 ? (
        <section className="paper-sheet p-8 text-center space-y-2">
          <h2 className="text-lg font-bold text-[#221f1b]">
            No readings in this period
          </h2>
          <p className="text-sm text-[#655e54]">
            There are 0 recorded glucose readings for {dateRangeLabel}.
          </p>
        </section>
      ) : report ? (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {STAT_DEFINITIONS.map((stat) => (
              <div key={stat.key} className="paper-sheet p-4 sm:p-5 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#655e54]">
                  {stat.label}
                </p>
                <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[#221f1b]">
                  {report[stat.key] ?? '—'}
                  {stat.unit && report[stat.key] !== null && (
                    <span className="text-xs font-normal text-[#655e54] ml-1">
                      {stat.unit}
                    </span>
                  )}
                </p>
              </div>
            ))}
          </section>

          {reportType === 'daily' ? (
            Array.isArray(report.readings) && (
              <section className="paper-sheet overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece3d5] bg-[#faf6ee] flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#221f1b]">
                    Readings on {formatDisplayDate(report.dateRange.start)}
                  </h2>
                  <span className="font-mono-num text-xs text-[#655e54]">
                    {report.count} {report.count === 1 ? 'entry' : 'entries'}
                  </span>
                </div>
                <ReadingList readings={report.readings} />
              </section>
            )
          ) : (
            <GlucoseTrendChart trend={report.trend} />
          )}
        </>
      ) : null}
    </div>
  );
}
