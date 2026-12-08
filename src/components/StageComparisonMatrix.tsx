import React from 'react';
import { StageId, WaterReading, AlertSeverity } from '../types/water';
import {
  PERMENKES_STANDARDS,
  STAGE_CONFIGS,
  STAGE_ORDER,
  evaluateChlorine,
  evaluatePh,
  evaluateReservoirLevel,
  evaluateTds,
  evaluateTurbidity,
} from '../data/standards';

interface StageComparisonMatrixProps {
  latestByStage: Record<StageId, WaterReading>;
  onSelectStage: (stage: StageId) => void;
}

function cellText(sev: AlertSeverity): string {
  if (sev === 'critical') {
    return 'text-rose-700 dark:text-rose-300 font-bold bg-rose-50/70 dark:bg-rose-500/15';
  }
  if (sev === 'warning') {
    return 'text-amber-700 dark:text-amber-300 font-semibold bg-amber-50/70 dark:bg-amber-500/15';
  }
  return 'text-slate-800 dark:text-slate-200';
}

function mobileCellStyle(sev: AlertSeverity): string {
  if (sev === 'critical') {
    return 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/35 dark:text-rose-200';
  }
  if (sev === 'warning') {
    return 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200';
  }
  return 'border-slate-200/80 bg-slate-50/70 text-slate-900 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100';
}

export const StageComparisonMatrix: React.FC<StageComparisonMatrixProps> = ({
  latestByStage,
  onSelectStage,
}) => {
  const rows: {
    label: string;
    standard: string;
    getValue: (st: StageId, r: WaterReading) => string;
    getSev: (st: StageId, r: WaterReading) => AlertSeverity;
  }[] = [
    {
      label: 'Kekeruhan',
      standard: '< 3.0 NTU',
      getValue: (_, r) => `${r.turbidity.toFixed(2)} NTU`,
      getSev: (st, r) => evaluateTurbidity(st, r.turbidity),
    },
    {
      label: 'pH Air',
      standard: '6.5 – 8.5',
      getValue: (_, r) => r.ph.toFixed(2),
      getSev: (st, r) => evaluatePh(st, r.ph),
    },
    {
      label: 'Sisa Klor',
      standard: '0.2 – 0.8 mg/L',
      getValue: (st, r) =>
        STAGE_CONFIGS[st].hasChlorine ? `${r.freeChlorine.toFixed(2)} mg/L` : '—',
      getSev: (st, r) =>
        STAGE_CONFIGS[st].hasChlorine ? evaluateChlorine(st, r.freeChlorine) : 'normal',
    },
    {
      label: 'TDS & DHL',
      standard: '< 300 mg/L',
      getValue: (_, r) => `${r.tds} mg/L (${r.conductivity} µS)`,
      getSev: (st, r) => evaluateTds(st, r.tds),
    },
    {
      label: 'Debit & Suhu',
      standard: 'Desain 50 L/dtk',
      getValue: (_, r) => `${r.flowRate.toFixed(1)} L/s • ${r.temperature.toFixed(1)}°C`,
      getSev: () => 'normal',
    },
    {
      label: 'Level Bak',
      standard: '35% – 92%',
      getValue: (_, r) => `${r.reservoirLevel.toFixed(1)}%`,
      getSev: (st, r) => evaluateReservoirLevel(st, r.reservoirLevel),
    },
  ];

  return (
    <div className="space-y-5">
      {/* 1. Stage-by-Stage Comparison */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden transition-colors">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              Perbandingan Lintas Tahap IPA
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kondisi aktual dari Air Baku (Intake) hingga Air Produksi (Reservoir)
            </p>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
            Acuan Permenkes No. 2/2023
          </span>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden p-3.5 space-y-3">
          {rows.map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 space-y-2 bg-white dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {row.label}
                </span>
                <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 rounded-md">
                  Standar: {row.standard}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STAGE_ORDER.map((st, idx) => {
                  const r = latestByStage[st];
                  const sev = row.getSev(st, r);
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onSelectStage(st)}
                      className={`p-2 rounded-lg border text-left cursor-pointer ${mobileCellStyle(
                        sev
                      )}`}
                    >
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {idx + 1}. {STAGE_CONFIGS[st].shortName}
                      </div>
                      <div className="font-mono-num text-xs font-bold mt-0.5 truncate">
                        {row.getValue(st, r)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/70 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
              <tr>
                <th className="py-3 px-5 font-semibold">Parameter</th>
                {STAGE_ORDER.map((st, idx) => (
                  <th key={st} className="py-3 px-5 font-semibold">
                    <button
                      type="button"
                      onClick={() => onSelectStage(st)}
                      className="text-left text-slate-800 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 cursor-pointer"
                    >
                      {idx + 1}. {STAGE_CONFIGS[st].shortName}
                    </button>
                  </th>
                ))}
                <th className="py-3 px-5 font-semibold text-emerald-700 dark:text-emerald-400">
                  Baku Mutu
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-5 font-medium text-slate-700 dark:text-slate-300">
                    {row.label}
                  </td>
                  {STAGE_ORDER.map((st) => {
                    const r = latestByStage[st];
                    return (
                      <td
                        key={st}
                        className={`py-3 px-5 font-mono-num text-xs sm:text-sm ${cellText(
                          row.getSev(st, r)
                        )}`}
                      >
                        {row.getValue(st, r)}
                      </td>
                    );
                  })}
                  <td className="py-3 px-5 font-mono-num text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {row.standard}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Reference Standards & SOP Actions */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs transition-colors">
        <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
          Standar Baku Mutu & Panduan Kendali Proses
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3.5">
          Target internal IPA dan tindakan korektif cepat bagi operator
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {PERMENKES_STANDARDS.map((item) => (
            <div
              key={item.parameter}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-3.5 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {item.parameter}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 font-mono-num">
                    Baku Mutu: {item.standard}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-500/30 font-mono-num">
                    Target: {item.targetIpa}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-200/60 dark:border-slate-800">
                {item.sopAction}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
