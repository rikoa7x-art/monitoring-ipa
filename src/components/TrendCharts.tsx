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
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { StageId, WaterReading } from '../types/water';
import { STAGE_CONFIGS, STAGE_ORDER } from '../data/standards';

interface TrendChartsProps {
  selectedStage: StageId;
  stageHistory: WaterReading[];
  latestByStage: Record<StageId, WaterReading>;
}

type ChartMetric = 'turbidity' | 'ph' | 'freeChlorine' | 'tds' | 'flowRate';

const METRIC_OPTIONS: {
  key: ChartMetric;
  label: string;
  unit: string;
  color: string;
}[] = [
  { key: 'turbidity', label: 'Kekeruhan (NTU)', unit: 'NTU', color: '#22d3ee' },
  { key: 'ph', label: 'pH Air', unit: 'pH', color: '#818cf8' },
  { key: 'freeChlorine', label: 'Sisa Klor (mg/L)', unit: 'mg/L', color: '#34d399' },
  { key: 'tds', label: 'TDS (mg/L)', unit: 'mg/L', color: '#38bdf8' },
  { key: 'flowRate', label: 'Debit (L/dtk)', unit: 'L/dtk', color: '#60a5fa' },
];

export const TrendCharts: React.FC<TrendChartsProps> = ({
  selectedStage,
  stageHistory,
  latestByStage,
}) => {
  const [activeMetric, setActiveMetric] = useState<ChartMetric>('turbidity');
  const cfg = STAGE_CONFIGS[selectedStage];

  // If stage doesn't have chlorine and user selected freeChlorine, still allow viewing or auto-note
  const effectiveMetric =
    !cfg.hasChlorine && activeMetric === 'freeChlorine' ? 'turbidity' : activeMetric;

  const metricInfo = METRIC_OPTIONS.find((m) => m.key === effectiveMetric) || METRIC_OPTIONS[0];

  const comparisonData = STAGE_ORDER.map((st) => ({
    name: STAGE_CONFIGS[st].shortName,
    turbidity: latestByStage[st].turbidity,
    ph: latestByStage[st].ph,
    tds: latestByStage[st].tds,
    stageId: st,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Main real-time trend chart */}
      <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Tren Real-Time — <span className="text-cyan-400">{cfg.name}</span>
            </h3>
            <p className="text-xs text-slate-400">
              Grafik deret waktu 25 pembacaan terakhir (sensor otomatis & uji manual)
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {METRIC_OPTIONS.map((opt) => {
              const disabled = opt.key === 'freeChlorine' && !cfg.hasChlorine;
              if (disabled) return null;
              const active = effectiveMetric === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setActiveMetric(opt.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stageHistory} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={metricInfo.color} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={metricInfo.color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="timestamp"
                stroke="#64748b"
                fontSize={11}
                tickMargin={8}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                domain={effectiveMetric === 'ph' ? [5.8, 9.0] : ['auto', 'auto']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#020617',
                  borderColor: '#1e293b',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#f1f5f9',
                }}
                formatter={(value: number) => [`${value} ${metricInfo.unit}`, metricInfo.label]}
                labelFormatter={(label) => `Waktu: ${label} WIB`}
              />

              {effectiveMetric === 'turbidity' && (
                <ReferenceLine
                  y={cfg.thresholds.turbidity.warnMax}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{
                    value: `Batas Waspada (${cfg.thresholds.turbidity.warnMax} NTU)`,
                    fill: '#fbbf24',
                    fontSize: 11,
                    position: 'insideTopRight',
                  }}
                />
              )}

              {effectiveMetric === 'ph' && (
                <>
                  <ReferenceLine y={cfg.thresholds.ph.critMin} stroke="#f43f5e" strokeDasharray="4 4" />
                  <ReferenceLine y={cfg.thresholds.ph.critMax} stroke="#f43f5e" strokeDasharray="4 4" />
                </>
              )}

              {effectiveMetric === 'freeChlorine' && cfg.thresholds.freeChlorine && (
                <>
                  <ReferenceLine
                    y={cfg.thresholds.freeChlorine.critMin}
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                    label={{
                      value: 'Min 0.2 mg/L',
                      fill: '#fb7185',
                      fontSize: 11,
                      position: 'insideBottomRight',
                    }}
                  />
                  <ReferenceLine
                    y={cfg.thresholds.freeChlorine.critMax}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                  />
                </>
              )}

              <Area
                type="monotone"
                dataKey={effectiveMetric}
                stroke={metricInfo.color}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#metricGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stage-to-Stage Turbidity Reduction Profile */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            Profil Penurunan Kekeruhan IPA
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Perbandingan kekeruhan (NTU) antar unit proses saat ini
          </p>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: '#1e293b',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                  formatter={(val: number) => [`${val.toFixed(2)} NTU`, 'Kekeruhan']}
                />
                <Bar dataKey="turbidity" radius={[6, 6, 0, 0]}>
                  {comparisonData.map((entry) => (
                    <Cell
                      key={entry.stageId}
                      fill={
                        entry.stageId === selectedStage
                          ? '#22d3ee'
                          : entry.stageId === 'reservoir'
                          ? '#34d399'
                          : '#3b82f6'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary breakdown list */}
        <div className="mt-4 pt-3 border-t border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-300">
            <span>Reduksi Koagulasi–Sedimentasi:</span>
            <span className="font-mono-num font-semibold text-cyan-300">
              {latestByStage.intake.turbidity > 0
                ? (
                    ((latestByStage.intake.turbidity - latestByStage.sedimentasi.turbidity) /
                      latestByStage.intake.turbidity) *
                    100
                  ).toFixed(1)
                : '0.0'}
              %
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>Kekeruhan Akhir Air Produksi:</span>
            <span className="font-mono-num font-semibold text-emerald-400">
              {latestByStage.reservoir.turbidity.toFixed(2)} NTU (Baku Mutu &lt; 3.0)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
