import React from 'react';
import { AlertSeverity, WaterReading } from '../types/water';
import {
  STAGE_CONFIGS,
  evaluateChlorine,
  evaluatePh,
  evaluateReservoirLevel,
  evaluateTds,
  evaluateTurbidity,
} from '../data/standards';

interface StageMetricsGridProps {
  reading: WaterReading;
  reservoirReading: WaterReading;
}

function badgeFor(severity: AlertSeverity) {
  if (severity === 'critical') {
    return (
      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
        Alarm
      </span>
    );
  }
  if (severity === 'warning') {
    return (
      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
        Waspada
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      Aman
    </span>
  );
}

function cardStyle(severity: AlertSeverity): string {
  if (severity === 'critical') {
    return 'bg-rose-50/50 border-rose-300 dark:bg-rose-950/25 dark:border-rose-500/50';
  }
  if (severity === 'warning') {
    return 'bg-amber-50/40 border-amber-300 dark:bg-amber-950/20 dark:border-amber-500/50';
  }
  return 'bg-white border-slate-200/90 dark:bg-slate-900 dark:border-slate-800';
}

export const StageMetricsGrid: React.FC<StageMetricsGridProps> = ({
  reading,
  reservoirReading,
}) => {
  const cfg = STAGE_CONFIGS[reading.stage];
  const turbSev = evaluateTurbidity(reading.stage, reading.turbidity);
  const phSev = evaluatePh(reading.stage, reading.ph);
  const clVal = cfg.hasChlorine ? reading.freeChlorine : reservoirReading.freeChlorine;
  const clSev = evaluateChlorine('reservoir', clVal);
  const tdsSev = evaluateTds(reading.stage, reading.tds);
  const lvlSev = evaluateReservoirLevel(reading.stage, reading.reservoirLevel);

  const flowM3PerHour = (reading.flowRate * 3.6).toFixed(0);
  const levelMeters = ((reading.reservoirLevel / 100) * cfg.levelMaxMeter).toFixed(2);
  const phPercent = Math.min(100, Math.max(0, ((reading.ph - 5.5) / 4.0) * 100));
  const turbPercent = Math.min(
    100,
    Math.max(4, (reading.turbidity / cfg.thresholds.turbidity.critMax) * 100)
  );

  return (
    <section className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
            {cfg.name}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            • {cfg.subtitle}
          </span>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Update{' '}
          <span className="font-mono-num font-medium text-slate-700 dark:text-slate-200">
            {reading.timestamp}
          </span>
          {' • '}
          <span
            className={
              reading.source === 'manual' ? 'text-amber-700 dark:text-amber-300 font-medium' : ''
            }
          >
            {reading.source === 'manual'
              ? `Input Lab (${reading.operatorName || 'Operator'})`
              : 'Sensor Online'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
        {/* 1. Kekeruhan */}
        <div
          className={`rounded-2xl p-3.5 border shadow-2xs flex flex-col justify-between transition-colors ${cardStyle(
            turbSev
          )}`}
        >
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Kekeruhan
              </span>
              {badgeFor(turbSev)}
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
                {reading.turbidity.toFixed(2)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">NTU</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  turbSev === 'critical'
                    ? 'bg-rose-500'
                    : turbSev === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-sky-500'
                }`}
                style={{ width: `${turbPercent}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              Batas &lt; {cfg.thresholds.turbidity.warnMax} NTU
            </div>
          </div>
        </div>

        {/* 2. pH Air */}
        <div
          className={`rounded-2xl p-3.5 border shadow-2xs flex flex-col justify-between transition-colors ${cardStyle(
            phSev
          )}`}
        >
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">pH Air</span>
              {badgeFor(phSev)}
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
                {reading.ph.toFixed(2)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">pH</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="h-1.5 rounded-full bg-gradient-to-r from-amber-400 via-emerald-500 to-indigo-500 relative">
              <div
                className="w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-800 shadow-xs absolute -top-0.5 -translate-x-1/2 transition-all duration-300"
                style={{ left: `${phPercent}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              Rentang {cfg.thresholds.ph.critMin} – {cfg.thresholds.ph.critMax}
            </div>
          </div>
        </div>

        {/* 3. Sisa Klor */}
        <div
          className={`rounded-2xl p-3.5 border shadow-2xs flex flex-col justify-between transition-colors ${cardStyle(
            clSev
          )}`}
        >
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {cfg.hasChlorine ? 'Sisa Klor' : 'Klor Reservoir'}
              </span>
              {badgeFor(clSev)}
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
                {clVal.toFixed(2)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">mg/L</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
            {cfg.hasChlorine ? 'Standar 0.2 – 0.8 mg/L' : 'Titik akhir distribusi'}
          </div>
        </div>

        {/* 4. TDS & Konduktivitas */}
        <div
          className={`rounded-2xl p-3.5 border shadow-2xs flex flex-col justify-between transition-colors ${cardStyle(
            tdsSev
          )}`}
        >
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">TDS</span>
              {badgeFor(tdsSev)}
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
                {reading.tds}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">mg/L</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex justify-between">
            <span>DHL</span>
            <span className="font-mono-num font-medium text-slate-700 dark:text-slate-300">
              {reading.conductivity} µS/cm
            </span>
          </div>
        </div>

        {/* 5. Debit & Suhu */}
        <div className="rounded-2xl p-3.5 border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs flex flex-col justify-between transition-colors">
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Debit Air
              </span>
              <span className="font-mono-num text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {reading.temperature.toFixed(1)}°C
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
                {reading.flowRate.toFixed(1)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">L/dtk</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex justify-between">
            <span>Volume</span>
            <span className="font-mono-num font-medium text-slate-700 dark:text-slate-300">
              {flowM3PerHour} m³/jam
            </span>
          </div>
        </div>

        {/* 6. Level Bak / Reservoir */}
        <div
          className={`rounded-2xl p-3.5 border shadow-2xs flex flex-col justify-between transition-colors ${cardStyle(
            lvlSev
          )}`}
        >
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                Level Bak
              </span>
              {badgeFor(lvlSev)}
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-mono-num text-2xl font-bold text-slate-900 dark:text-slate-50">
                {reading.reservoirLevel.toFixed(1)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">%</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  lvlSev === 'critical'
                    ? 'bg-rose-500'
                    : lvlSev === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-teal-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(5, reading.reservoirLevel))}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 flex justify-between">
              <span>Tinggi</span>
              <span className="font-mono-num font-medium text-slate-700 dark:text-slate-300">
                {levelMeters} / {cfg.levelMaxMeter.toFixed(1)} m
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
