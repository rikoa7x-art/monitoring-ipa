import React from 'react';
import { StageId, WaterReading, AlertSeverity } from '../types/water';
import {
  STAGE_CONFIGS,
  STAGE_ORDER,
  evaluateChlorine,
  evaluatePh,
  evaluateReservoirLevel,
  evaluateStageOverall,
  evaluateTds,
  evaluateTurbidity,
} from '../data/standards';

interface StageComparisonMatrixProps {
  latestByStage: Record<StageId, WaterReading>;
  onSelectStage: (stage: StageId) => void;
}

function cellColor(sev: AlertSeverity): string {
  if (sev === 'critical') return 'text-rose-300 font-bold bg-rose-500/10';
  if (sev === 'warning') return 'text-amber-300 font-semibold bg-amber-500/10';
  return 'text-slate-100';
}

function mobileBoxColor(sev: AlertSeverity): string {
  if (sev === 'critical') return 'border-rose-500/50 bg-rose-950/25 text-rose-200';
  if (sev === 'warning') return 'border-amber-500/40 bg-amber-950/20 text-amber-200';
  return 'border-slate-800 bg-slate-950/70 text-slate-100';
}

export const StageComparisonMatrix: React.FC<StageComparisonMatrixProps> = ({
  latestByStage,
  onSelectStage,
}) => {
  const mobileParameters: {
    label: string;
    standard: string;
    getValue: (st: StageId, r: WaterReading) => string;
    getSev: (st: StageId, r: WaterReading) => AlertSeverity;
  }[] = [
    {
      label: 'Kekeruhan (Turbidity)',
      standard: 'Baku Mutu < 3.0 NTU',
      getValue: (_, r) => `${r.turbidity.toFixed(2)} NTU`,
      getSev: (st, r) => evaluateTurbidity(st, r.turbidity),
    },
    {
      label: 'Derajat Keasaman (pH)',
      standard: 'Standar 6.5 – 8.5',
      getValue: (_, r) => r.ph.toFixed(2),
      getSev: (st, r) => evaluatePh(st, r.ph),
    },
    {
      label: 'Sisa Klor Bebas (Cl₂)',
      standard: '0.2 – 0.8 mg/L',
      getValue: (st, r) =>
        STAGE_CONFIGS[st].hasChlorine ? `${r.freeChlorine.toFixed(2)} mg/L` : '—',
      getSev: (st, r) =>
        STAGE_CONFIGS[st].hasChlorine ? evaluateChlorine(st, r.freeChlorine) : 'normal',
    },
    {
      label: 'TDS & Konduktivitas',
      standard: '< 300 mg/L',
      getValue: (_, r) => `${r.tds} mg/L (${r.conductivity} µS)`,
      getSev: (st, r) => evaluateTds(st, r.tds),
    },
    {
      label: 'Debit & Suhu Air',
      standard: 'Desain 250 L/dtk',
      getValue: (_, r) => `${r.flowRate.toFixed(1)} L/s • ${r.temperature.toFixed(1)}°C`,
      getSev: () => 'normal',
    },
    {
      label: 'Level Bak / Reservoir',
      standard: 'Aman 35% – 92%',
      getValue: (_, r) => `${r.reservoirLevel.toFixed(1)}%`,
      getSev: (st, r) => evaluateReservoirLevel(st, r.reservoirLevel),
    },
  ];

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-3.5 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-slate-100">
            Matriks Perbandingan Kualitas Air Lintas Tahap IPA
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Perbandingan efektivitas tiap unit pengolahan dari Intake hingga Distribusi
          </p>
        </div>
        <span className="self-start sm:self-auto text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
          Permenkes RI No. 2 Tahun 2023
        </span>
      </div>

      {/* MOBILE VIEW (< md): Stacked Parameter Cards with 2x2 Stage Grid */}
      <div className="md:hidden p-3.5 space-y-3">
        {/* Stage Status Summary Pills */}
        <div className="grid grid-cols-2 gap-2 pb-1">
          {STAGE_ORDER.map((st, idx) => {
            const sev = evaluateStageOverall(latestByStage[st]);
            return (
              <button
                key={st}
                type="button"
                onClick={() => onSelectStage(st)}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 active:border-cyan-400 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400">TAHAP 0{idx + 1}</div>
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    {STAGE_CONFIGS[st].shortName}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    sev === 'critical'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : sev === 'warning'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {sev === 'critical' ? 'Alarm' : sev === 'warning' ? 'Waspada' : 'Normal'}
                </span>
              </button>
            );
          })}
        </div>

        {mobileParameters.map((param) => (
          <div
            key={param.label}
            className="rounded-xl border border-slate-800 bg-slate-950/40 p-3 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">{param.label}</span>
              <span className="text-[10px] font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full">
                {param.standard}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {STAGE_ORDER.map((st) => {
                const r = latestByStage[st];
                const sev = param.getSev(st, r);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onSelectStage(st)}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${mobileBoxColor(
                      sev
                    )}`}
                  >
                    <div className="text-[10px] text-slate-400">{STAGE_CONFIGS[st].shortName}</div>
                    <div className="font-mono-num text-xs font-bold mt-0.5 truncate">
                      {param.getValue(st, r)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP VIEW (>= md): Full Comparison Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-950/80 text-xs uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3.5 px-5">Parameter Kualitas Air</th>
              {STAGE_ORDER.map((st) => (
                <th key={st} className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => onSelectStage(st)}
                    className="text-left hover:text-cyan-300 transition-colors cursor-pointer"
                  >
                    <div className="text-slate-200 font-semibold">{STAGE_CONFIGS[st].name}</div>
                    <div className="text-[11px] font-normal text-slate-500 normal-case">
                      {STAGE_CONFIGS[st].subtitle}
                    </div>
                  </button>
                </th>
              ))}
              <th className="py-3.5 px-5 text-emerald-400">Baku Mutu Produksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            <tr>
              <td className="py-3.5 px-5 font-medium text-slate-300">Kekeruhan (Turbidity)</td>
              {STAGE_ORDER.map((st) => {
                const r = latestByStage[st];
                return (
                  <td
                    key={st}
                    className={`py-3.5 px-5 font-mono-num ${cellColor(
                      evaluateTurbidity(st, r.turbidity)
                    )}`}
                  >
                    {r.turbidity.toFixed(2)} NTU
                  </td>
                );
              })}
              <td className="py-3.5 px-5 text-xs text-emerald-300 font-medium">
                &lt; 3.0 NTU (Target &lt; 1.0)
              </td>
            </tr>

            <tr>
              <td className="py-3.5 px-5 font-medium text-slate-300">Derajat Keasaman (pH)</td>
              {STAGE_ORDER.map((st) => {
                const r = latestByStage[st];
                return (
                  <td
                    key={st}
                    className={`py-3.5 px-5 font-mono-num ${cellColor(evaluatePh(st, r.ph))}`}
                  >
                    {r.ph.toFixed(2)}
                  </td>
                );
              })}
              <td className="py-3.5 px-5 text-xs text-emerald-300 font-medium">6.5 – 8.5</td>
            </tr>

            <tr>
              <td className="py-3.5 px-5 font-medium text-slate-300">Sisa Klor Bebas (Free Cl₂)</td>
              {STAGE_ORDER.map((st) => {
                const r = latestByStage[st];
                const hasCl = STAGE_CONFIGS[st].hasChlorine;
                return (
                  <td
                    key={st}
                    className={`py-3.5 px-5 font-mono-num ${
                      hasCl ? cellColor(evaluateChlorine(st, r.freeChlorine)) : 'text-slate-500'
                    }`}
                  >
                    {hasCl ? `${r.freeChlorine.toFixed(2)} mg/L` : '— (Pra-Klorinasi Opsional)'}
                  </td>
                );
              })}
              <td className="py-3.5 px-5 text-xs text-emerald-300 font-medium">0.2 – 0.8 mg/L</td>
            </tr>

            <tr>
              <td className="py-3.5 px-5 font-medium text-slate-300">TDS (Padatan Terlarut)</td>
              {STAGE_ORDER.map((st) => {
                const r = latestByStage[st];
                return (
                  <td
                    key={st}
                    className={`py-3.5 px-5 font-mono-num ${cellColor(evaluateTds(st, r.tds))}`}
                  >
                    {r.tds} mg/L
                  </td>
                );
              })}
              <td className="py-3.5 px-5 text-xs text-emerald-300 font-medium">&lt; 300 mg/L</td>
            </tr>

            <tr>
              <td className="py-3.5 px-5 font-medium text-slate-300">Konduktivitas (DHL)</td>
              {STAGE_ORDER.map((st) => (
                <td key={st} className="py-3.5 px-5 font-mono-num text-slate-200">
                  {latestByStage[st].conductivity} µS/cm
                </td>
              ))}
              <td className="py-3.5 px-5 text-xs text-slate-400">&lt; 600 µS/cm</td>
            </tr>

            <tr>
              <td className="py-3.5 px-5 font-medium text-slate-300">Suhu Air</td>
              {STAGE_ORDER.map((st) => (
                <td key={st} className="py-3.5 px-5 font-mono-num text-slate-200">
                  {latestByStage[st].temperature.toFixed(1)} °C
                </td>
              ))}
              <td className="py-3.5 px-5 text-xs text-slate-400">Suhu Udara ± 3 °C</td>
            </tr>

            <tr>
              <td className="py-3.5 px-5 font-medium text-slate-300">Debit Aliran (Flow Rate)</td>
              {STAGE_ORDER.map((st) => (
                <td key={st} className="py-3.5 px-5 font-mono-num text-cyan-300 font-medium">
                  {latestByStage[st].flowRate.toFixed(1)} L/dtk
                </td>
              ))}
              <td className="py-3.5 px-5 text-xs text-slate-400">Kapasitas Desain 250 L/dtk</td>
            </tr>

            <tr>
              <td className="py-3.5 px-5 font-medium text-slate-300">Level Bak / Reservoir</td>
              {STAGE_ORDER.map((st) => {
                const r = latestByStage[st];
                return (
                  <td
                    key={st}
                    className={`py-3.5 px-5 font-mono-num ${cellColor(
                      evaluateReservoirLevel(st, r.reservoirLevel)
                    )}`}
                  >
                    {r.reservoirLevel.toFixed(1)}%
                  </td>
                );
              })}
              <td className="py-3.5 px-5 text-xs text-slate-400">35% – 92%</td>
            </tr>

            <tr className="bg-slate-950/40">
              <td className="py-3.5 px-5 font-semibold text-slate-200">Status Keseluruhan Unit</td>
              {STAGE_ORDER.map((st) => {
                const sev = evaluateStageOverall(latestByStage[st]);
                return (
                  <td key={st} className="py-3.5 px-5">
                    {sev === 'normal' && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        Memenuhi Target
                      </span>
                    )}
                    {sev === 'warning' && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        Waspada Operasional
                      </span>
                    )}
                    {sev === 'critical' && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                        Alarm Tindakan
                      </span>
                    )}
                  </td>
                );
              })}
              <td className="py-3.5 px-5 text-xs text-slate-400">Evaluasi Real-Time</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
