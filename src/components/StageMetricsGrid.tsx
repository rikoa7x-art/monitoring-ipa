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
      <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
        Melewati Baku Mutu
      </span>
    );
  }
  if (severity === 'warning') {
    return (
      <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
        Perlu Perhatian
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <span>Parameter Real-Time:</span>
            <span className="text-cyan-400">{cfg.name}</span>
          </h3>
          <p className="text-xs text-slate-400">{cfg.description}</p>
        </div>
        <div className="text-xs text-slate-400 flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-lg">
          <span>Update Terakhir:</span>
          <span className="font-mono-num text-slate-200 font-medium">{reading.timestamp} WIB</span>
          <span className="text-slate-600">|</span>
          <span className={reading.source === 'manual' ? 'text-amber-300 font-medium' : 'text-cyan-300'}>
            {reading.source === 'manual' ? `Input Lab (${reading.operatorName || 'Operator'})` : 'Sensor Online'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* 1. Kekeruhan (Turbidity) */}
        <div className={`rounded-2xl p-4 border transition-colors ${cardBorder(turbSev)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-cyan-500/15 text-cyan-400">
              <Droplet className="w-4 h-4" />
            </div>
            {statusPill(turbSev)}
          </div>
          <div className="text-xs text-slate-400 font-medium">Kekeruhan (Turbidity)</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl font-bold text-slate-50">
              {reading.turbidity.toFixed(2)}
            </span>
            <span className="text-xs font-semibold text-slate-400">NTU</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400 flex justify-between">
            <span>Target:</span>
            <span className="text-slate-300 font-medium">{cfg.thresholds.turbidity.targetText}</span>
          </div>
        </div>

        {/* 2. pH Air */}
        <div className={`rounded-2xl p-4 border transition-colors ${cardBorder(phSev)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-400">
              <Activity className="w-4 h-4" />
            </div>
            {statusPill(phSev)}
          </div>
          <div className="text-xs text-slate-400 font-medium">Derajat Keasaman (pH)</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl font-bold text-slate-50">
              {reading.ph.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400">pH</span>
          </div>
          {/* Mini pH gradient scale */}
          <div className="mt-2.5">
            <div className="h-1.5 rounded-full bg-gradient-to-r from-amber-500 via-emerald-500 to-purple-500 relative">
              <div
                className="w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-900 shadow absolute -top-0.5 -translate-x-1/2 transition-all duration-300"
                style={{ left: `${phPercent}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-slate-400 flex justify-between">
              <span>Rentang Aman:</span>
              <span className="text-slate-300 font-medium">{cfg.thresholds.ph.targetText}</span>
            </div>
          </div>
        </div>

        {/* 3. Sisa Klor Bebas */}
        <div className={`rounded-2xl p-4 border transition-colors ${cardBorder(clSev)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            {statusPill(clSev)}
          </div>
          <div className="text-xs text-slate-400 font-medium">
            {cfg.hasChlorine ? 'Sisa Klor (Free Cl₂)' : 'Sisa Klor (di Reservoir)'}
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl font-bold text-slate-50">
              {(cfg.hasChlorine ? reading.freeChlorine : reservoirReading.freeChlorine).toFixed(2)}
            </span>
            <span className="text-xs font-semibold text-slate-400">mg/L</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            {cfg.hasChlorine ? (
              <>
                <span>Baku Mutu:</span>
                <span className="text-slate-300 font-medium">0.2 – 0.8 mg/L</span>
              </>
            ) : (
              <span className="flex items-center gap-1 text-slate-400">
                <Info className="w-3 h-3 text-cyan-400 shrink-0" />
                Injeksi klor di titik Reservoir
              </span>
            )}
          </div>
        </div>

        {/* 4. TDS & Konduktivitas */}
        <div className={`rounded-2xl p-4 border transition-colors ${cardBorder(tdsSev)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-sky-500/15 text-sky-400">
              <Zap className="w-4 h-4" />
            </div>
            {statusPill(tdsSev)}
          </div>
          <div className="text-xs text-slate-400 font-medium">TDS & Konduktivitas</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl font-bold text-slate-50">{reading.tds}</span>
            <span className="text-xs font-semibold text-slate-400">mg/L</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400 flex justify-between">
            <span>EC (DHL):</span>
            <span className="font-mono-num text-slate-200 font-medium">{reading.conductivity} µS/cm</span>
          </div>
        </div>

        {/* 5. Suhu & Debit Air */}
        <div className="rounded-2xl p-4 border border-slate-800 bg-slate-900/75">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-blue-500/15 text-blue-400">
              <Gauge className="w-4 h-4" />
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full bg-slate-800 text-slate-300">
              <Thermometer className="w-3 h-3 text-orange-400" />
              {reading.temperature.toFixed(1)} °C
            </span>
          </div>
          <div className="text-xs text-slate-400 font-medium">Debit Aliran (Flow Rate)</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl font-bold text-slate-50">
              {reading.flowRate.toFixed(1)}
            </span>
            <span className="text-xs font-semibold text-slate-400">L/dtk</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400 flex justify-between">
            <span>Volume Jam:</span>
            <span className="font-mono-num text-slate-200 font-medium">{flowM3PerHour} m³/jam</span>
          </div>
        </div>

        {/* 6. Visualisasi Level Reservoir / Bak */}
        <div className={`rounded-2xl p-4 border transition-colors relative overflow-hidden ${cardBorder(lvlSev)}`}>
          {/* Subtle liquid background level */}
          <div
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-500/20 to-cyan-400/5 transition-all duration-700 pointer-events-none"
            style={{ height: `${Math.min(100, Math.max(8, reading.reservoirLevel))}%` }}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-lg bg-teal-500/15 text-teal-300">
                <Waves className="w-4 h-4" />
              </div>
              {statusPill(lvlSev)}
            </div>
            <div className="text-xs text-slate-300 font-medium truncate" title={cfg.levelLabel}>
              {cfg.levelLabel}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono-num text-2xl font-bold text-slate-50">
                {reading.reservoirLevel.toFixed(1)}
              </span>
              <span className="text-xs font-semibold text-slate-300">%</span>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-300 flex justify-between">
              <span>Tinggi Muka Air:</span>
              <span className="font-mono-num font-medium">
                {levelMeters} / {cfg.levelMaxMeter.toFixed(1)} m
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
