import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { StageId, WaterReading } from '../types/water';
import { STAGE_CONFIGS, STAGE_ORDER } from '../data/standards';

interface TrendChartsProps {
  selectedStage: StageId;
  stageHistory: WaterReading[];
  latestByStage: Record<StageId, WaterReading>;
  onSelectStage: (stage: StageId) => void;
}

type ChartMetric = 'turbidity' | 'ph' | 'freeChlorine' | 'tds' | 'flowRate';

const METRIC_OPTIONS: {
  key: ChartMetric;
  label: string;
  unit: string;
  color: string;
}[] = [
  { key: 'turbidity', label: 'Kekeruhan', unit: 'NTU', color: '#0284c7' },
  { key: 'ph', label: 'pH Air', unit: 'pH', color: '#4f46e5' },
  { key: 'freeChlorine', label: 'Sisa Klor', unit: 'mg/L', color: '#059669' },
  { key: 'tds', label: 'TDS', unit: 'mg/L', color: '#0d9488' },
  { key: 'flowRate', label: 'Debit', unit: 'L/dtk', color: '#2563eb' },
];

export const TrendCharts: React.FC<TrendChartsProps> = ({
  selectedStage,
  stageHistory,
  latestByStage,
  onSelectStage,
}) => {
  const [activeMetric, setActiveMetric] = useState<ChartMetric>('turbidity');
  const cfg = STAGE_CONFIGS[selectedStage];

  const effectiveMetric =
    !cfg.hasChlorine && activeMetric === 'freeChlorine' ? 'turbidity' : activeMetric;

  const metricInfo = METRIC_OPTIONS.find((m) => m.key === effectiveMetric) || METRIC_OPTIONS[0];
  const maxTurb = Math.max(latestByStage.intake.turbidity, 10);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Main real-time trend chart */}
      <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900">
              Grafik Tren • {cfg.shortName}
            </h3>
            <p className="text-xs text-slate-500">25 pembacaan terakhir secara real-time</p>
          </div>

          <div className="flex overflow-x-auto no-scrollbar gap-1 bg-slate-100 p-1 rounded-xl">
            {METRIC_OPTIONS.map((opt) => {
              if (opt.key === 'freeChlorine' && !cfg.hasChlorine) return null;
              const active = effectiveMetric === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setActiveMetric(opt.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-52 sm:h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stageHistory} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="cleanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={metricInfo.color} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={metricInfo.color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="timestamp"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                minTickGap={26}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                width={42}
                tickLine={false}
                axisLine={false}
                domain={effectiveMetric === 'ph' ? [5.8, 9.0] : ['auto', 'auto']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#0f172a',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                }}
                formatter={(value: number) => [`${value} ${metricInfo.unit}`, metricInfo.label]}
                labelFormatter={(label) => `Jam ${label} WIB`}
              />

              {effectiveMetric === 'turbidity' && (
                <ReferenceLine
                  y={cfg.thresholds.turbidity.warnMax}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                />
              )}

              {effectiveMetric === 'freeChlorine' && cfg.thresholds.freeChlorine && (
                <ReferenceLine
                  y={cfg.thresholds.freeChlorine.critMin}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                />
              )}

              <Area
                type="monotone"
                dataKey={effectiveMetric}
                stroke={metricInfo.color}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#cleanGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Clean Visual Turbidity Reduction List (simpler & clearer than a second chart!) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col justify-between">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-slate-900">
            Tahapan Penjernihan Air
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Penurunan kekeruhan dari air baku hingga air bersih
          </p>

          <div className="space-y-3.5">
            {STAGE_ORDER.map((st, idx) => {
              const r = latestByStage[st];
              const pct = Math.min(100, Math.max(3, (r.turbidity / maxTurb) * 100));
              const isSelected = st === selectedStage;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onSelectStage(st)}
                  className="w-full text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span
                      className={`font-medium ${
                        isSelected ? 'text-sky-700 font-semibold' : 'text-slate-700 group-hover:text-slate-900'
                      }`}
                    >
                      {idx + 1}. {STAGE_CONFIGS[st].shortName}
                    </span>
                    <span className="font-mono-num font-semibold text-slate-900">
                      {r.turbidity.toFixed(2)} <span className="text-slate-400 font-normal">NTU</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        st === 'reservoir'
                          ? 'bg-emerald-500'
                          : isSelected
                          ? 'bg-sky-500'
                          : 'bg-slate-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500">Standar Permenkes No. 2/2023</span>
          <span className="font-mono-num font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
            &lt; 3.0 NTU
          </span>
        </div>
      </div>
    </section>
  );
};
