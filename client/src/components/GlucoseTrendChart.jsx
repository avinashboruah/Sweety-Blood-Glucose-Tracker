import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDisplayDate, formatShortDate } from '../utils/readings';

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const point = payload[0].payload;
  return (
    <div className="paper-sheet px-3.5 py-2.5 text-xs space-y-1">
      <p className="font-semibold text-[#221f1b]">
        {formatDisplayDate(point.date)}
      </p>
      <p className="font-mono-num font-bold text-[#2c5e4f]">
        Avg: {point.average} mg/dL
      </p>
      <p className="font-mono-num text-[#655e54]">
        Range: {point.lowest}–{point.highest} mg/dL ({point.count}{' '}
        {point.count === 1 ? 'reading' : 'readings'})
      </p>
    </div>
  );
}

function TrendCanvas({ trend, heightClass }) {
  return (
    <div className={`${heightClass} w-full`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={trend} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
          <CartesianGrid stroke="#e6ded0" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            tick={{ fill: '#655e54', fontSize: 12 }}
            axisLine={{ stroke: '#d8cebe' }}
            tickLine={{ stroke: '#d8cebe' }}
          />
          <YAxis
            domain={['dataMin - 15', 'dataMax + 15']}
            tick={{ fill: '#655e54', fontSize: 12 }}
            axisLine={{ stroke: '#d8cebe' }}
            tickLine={{ stroke: '#d8cebe' }}
          />
          <Tooltip content={<ChartTooltip />} />
          <ReferenceLine
            y={140}
            stroke="#9ec2b4"
            strokeDasharray="5 5"
            strokeWidth={1.5}
          />
          <Line
            type="monotone"
            dataKey="average"
            stroke="#2c5e4f"
            strokeWidth={2.5}
            dot={{ r: 4.5, fill: '#fffdf8', stroke: '#2c5e4f', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#2c5e4f', stroke: '#fffdf8', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function GlucoseTrendChart({
  trend,
  embedded = false,
  heightClass = 'h-72',
}) {
  if (!Array.isArray(trend) || trend.length === 0) return null;

  if (embedded) {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#655e54]">
          <span>Daily average glucose (mg/dL)</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#2c5e4f]" />
              Daily avg
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-4 border-t-2 border-dashed border-[#b7d3c8]" />
              140 target
            </span>
          </div>
        </div>
        <TrendCanvas trend={trend} heightClass={heightClass} />
      </div>
    );
  }

  return (
    <section className="paper-sheet overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece3d5] bg-[#faf6ee] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#221f1b]">
            Monthly glucose trend
          </h2>
          <p className="text-xs text-[#655e54]">
            Daily average glucose (mg/dL) across the selected period
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#655e54]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#2c5e4f]" />
            Daily avg
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-4 border-t-2 border-dashed border-[#b7d3c8]" />
            140 mg/dL target
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <TrendCanvas trend={trend} heightClass={heightClass} />
      </div>
    </section>
  );
}
