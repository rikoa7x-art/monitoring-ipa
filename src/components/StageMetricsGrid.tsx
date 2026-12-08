import React from 'react';
import {
  Droplet,
  Activity,
  ShieldCheck,
  Zap,
  Thermometer,
  Gauge,
  Waves,
  Info,
} from 'lucide-react';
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

function statusPill(severity: AlertSeverity) {
  if (severity === 'critical') {
    return (
      <span className="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 whitespace-nowrap">
        <span className="sm:hidden">Bahaya</span>
        <span className="hidden sm:inline">Melewati Baku Mutu</span>
      </span>
    );
  }
  if (severity === 'warning') {
    return (
      <span className="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 whitespace-nowrap">
        <span className="sm:hidden">Waspada</span>
        <span className="hidden sm:inline">Perlu Perhatian</span>
      </span>
    );
  }
  return (
    <span className="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
      Optimal
    </span>
  );
}

function cardBorder(severity: AlertSeverity): string {
  if (severity === 'critical') return 'border-rose-500/60 bg-rose-950/15';
  if (severity === 'warning') return 'border-amber-500/50 bg-amber-950/10';
  return 'border-slate-800 bg-slate-900/75';
}

export const StageMetricsGrid: React.FC<StageMetricsGridProps> = ({
  reading,
  reservoirReading,
}) => {
  const cfg = STAGE_CONFIGS[reading.stage];
  const turbSev = evaluateTurbidity(reading.stage, reading.turbidity);
  const phSev = evaluatePh(reading.stage, reading.ph);
  const clSev = cfg.hasChlorine
    ? evaluateChlorine('reservoir', reading.freeChlorine)
    : evaluateChlorine('reservoir', reservoirReading.freeChlorine);
  const tdsSev = evaluateTds(reading.stage, reading.tds);
  const lvlSev = evaluateReservoirLevel(reading.stage, reading.reservoirLevel);

  const flowM3PerHour = (reading.flowRate * 3.6).toFixed(0);
  const levelMeters = ((reading.reservoirLevel / 100) * cfg.levelMaxMeter).toFixed(2);

  // pH marker position between 5.5 and 9.5
  const phPercent = Math.min(100, Math.max(0, ((reading.ph - 5.5) / 4.0) * 100));

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex flex-wrap items-center gap-1.5">
            <span>Parameter Real-Time:</span>
            <span className="text-cyan-400">{cfg.name}</span>
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed">{cfg.description}</p>
        </div>
        <div className="text-[11px] sm:text-xs text-slate-400 flex items-center justify-between sm:justify-start gap-2 bg-slate-900/90 border border-slate-800 px-2.5 sm:px-3 py-1.5 rounded-lg">
          <div className="flex items-center gap-1.5">
            <span>Update:</span>
            <span className="font-mono-num text-slate-200 font-medium">{reading.timestamp} WIB</span>
          </div>
          <span className="text-slate-600">|</span>
          <span
            className={`truncate ${
              reading.source === 'manual' ? 'text-amber-300 font-medium' : 'text-cyan-300'
            }`}
          >
            {reading.source === 'manual'
              ? `Uji Lab (${reading.operatorName || 'Operator'})`
              : 'Sensor Online'}
          </span>
        </div>
      </div>

      {/* 2-Column Grid on Smartphones so all 6 parameters fit comfortably in 1 view */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-4">
        {/* 1. Kekeruhan (Turbidity) */}
        <div className={`rounded-2xl p-3 sm:p-4 border transition-colors flex flex-col justify-between ${cardBorder(turbSev)}`}>
          <div>
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-cyan-500/15 text-cyan-400">
                <Droplet className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              {statusPill(turbSev)}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 font-medium leading-tight">
              Kekeruhan
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-slate-50">
                {reading.turbidity.toFixed(2)}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-400">NTU</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-[10px] sm:text-[11px] text-slate-400 flex items-center justify-between gap-1">
            <span className="shrink-0">Target:</span>
            <span className="text-slate-300 font-medium truncate">
              &lt; {cfg.thresholds.turbidity.warnMax} NTU
            </span>
          </div>
        </div>

        {/* 2. pH Air */}
        <div className={`rounded-2xl p-3 sm:p-4 border transition-colors flex flex-col justify-between ${cardBorder(phSev)}`}>
          <div>
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-indigo-500/15 text-indigo-400">
                <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              {statusPill(phSev)}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 font-medium leading-tight">
              pH Air
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-slate-50">
                {reading.ph.toFixed(2)}
              </span>
              <span className="text-[11px] sm:text-xs text-slate-400">pH</span>
            </div>
          </div>
          {/* Mini pH gradient scale */}
          <div className="mt-2.5">
            <div className="h-1.5 rounded-full bg-gradient-to-r from-amber-500 via-emerald-500 to-purple-500 relative">
              <div
                className="w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-900 shadow absolute -top-0.5 -translate-x-1/2 transition-all duration-300"
                style={{ left: `${phPercent}%` }}
              />
            </div>
            <div className="mt-1.5 text-[10px] sm:text-[11px] text-slate-400 flex justify-between gap-1">
              <span>Aman:</span>
              <span className="text-slate-300 font-medium truncate">
                {cfg.thresholds.ph.critMin}–{cfg.thresholds.ph.critMax}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Sisa Klor Bebas */}
        <div className={`rounded-2xl p-3 sm:p-4 border transition-colors flex flex-col justify-between ${cardBorder(clSev)}`}>
          <div>
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              {statusPill(clSev)}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 font-medium leading-tight">
              {cfg.hasChlorine ? 'Sisa Klor (Cl₂)' : 'Klor Reservoir'}
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-slate-50">
                {(cfg.hasChlorine ? reading.freeChlorine : reservoirReading.freeChlorine).toFixed(2)}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-400">mg/L</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-[10px] sm:text-[11px] text-slate-400 flex items-center justify-between gap-1">
            {cfg.hasChlorine ? (
              <>
                <span>Standar:</span>
                <span className="text-slate-300 font-medium">0.2–0.8</span>
              </>
            ) : (
              <span className="flex items-center gap-1 text-slate-400 truncate">
                <Info className="w-3 h-3 text-cyan-400 shrink-0" />
                <span className="truncate">Titik Reservoir</span>
              </span>
            )}
          </div>
        </div>

        {/* 4. TDS & Konduktivitas */}
        <div className={`rounded-2xl p-3 sm:p-4 border transition-colors flex flex-col justify-between ${cardBorder(tdsSev)}`}>
          <div>
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-sky-500/15 text-sky-400">
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              {statusPill(tdsSev)}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 font-medium leading-tight">
              TDS & DHL
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-slate-50">
                {reading.tds}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-400">mg/L</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-[10px] sm:text-[11px] text-slate-400 flex justify-between gap-1">
            <span>EC:</span>
            <span className="font-mono-num text-slate-200 font-medium">
              {reading.conductivity} µS
            </span>
          </div>
        </div>

        {/* 5. Suhu & Debit Air */}
        <div className="rounded-2xl p-3 sm:p-4 border border-slate-800 bg-slate-900/75 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-blue-500/15 text-blue-400">
                <Gauge className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <span className="inline-flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-medium rounded-full bg-slate-800 text-slate-300">
                <Thermometer className="w-3 h-3 text-orange-400" />
                {reading.temperature.toFixed(1)}°C
              </span>
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 font-medium leading-tight">
              Debit Aliran
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-slate-50">
                {reading.flowRate.toFixed(1)}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-400">L/s</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-[10px] sm:text-[11px] text-slate-400 flex justify-between gap-1">
            <span>Vol:</span>
            <span className="font-mono-num text-slate-200 font-medium">{flowM3PerHour} m³/j</span>
          </div>
        </div>

        {/* 6. Visualisasi Level Reservoir / Bak */}
        <div className={`rounded-2xl p-3 sm:p-4 border transition-colors relative overflow-hidden flex flex-col justify-between ${cardBorder(lvlSev)}`}>
          <div
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-500/20 to-cyan-400/5 transition-all duration-700 pointer-events-none"
            style={{ height: `${Math.min(100, Math.max(8, reading.reservoirLevel))}%` }}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-1 mb-2">
              <div className="p-1.5 sm:p-2 rounded-lg bg-teal-500/15 text-teal-300">
                <Waves className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              {statusPill(lvlSev)}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-300 font-medium truncate" title={cfg.levelLabel}>
              {cfg.levelLabel}
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-slate-50">
                {reading.reservoirLevel.toFixed(1)}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-300">%</span>
            </div>
          </div>
          <div className="relative z-10 mt-2.5 pt-2 border-t border-slate-800/80 text-[10px] sm:text-[11px] text-slate-300 flex justify-between gap-1">
            <span>Tinggi:</span>
            <span className="font-mono-num font-medium">
              {levelMeters}/{cfg.levelMaxMeter.toFixed(1)}m
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
