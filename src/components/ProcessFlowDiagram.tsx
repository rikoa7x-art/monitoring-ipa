import React from 'react';
import {
  Waves,
  Filter,
  Droplets,
  Database,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { AlertSeverity, StageId, WaterReading } from '../types/water';
import { STAGE_CONFIGS, STAGE_ORDER, evaluateStageOverall } from '../data/standards';

interface ProcessFlowDiagramProps {
  latestByStage: Record<StageId, WaterReading>;
  selectedStage: StageId;
  onSelectStage: (stage: StageId) => void;
  isRunning: boolean;
}

const STAGE_ICONS: Record<StageId, React.ReactNode> = {
  intake: <Waves className="w-4 h-4 sm:w-5 sm:h-5" />,
  sedimentasi: <Droplets className="w-4 h-4 sm:w-5 sm:h-5" />,
  filtrasi: <Filter className="w-4 h-4 sm:w-5 sm:h-5" />,
  reservoir: <Database className="w-4 h-4 sm:w-5 sm:h-5" />,
};

const SEVERITY_STYLES: Record<
  AlertSeverity,
  { badge: string; dot: string; border: string; glow: string; icon: React.ReactNode; label: string }
> = {
  normal: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
    border: 'border-slate-800 hover:border-cyan-500/50',
    glow: '',
    icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />,
    label: 'Normal',
  },
  warning: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
    border: 'border-amber-500/50 hover:border-amber-400',
    glow: 'shadow-[0_0_20px_-6px_rgba(245,158,11,0.35)]',
    icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />,
    label: 'Waspada',
  },
  critical: {
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse',
    dot: 'bg-rose-500 animate-ping',
    border: 'border-rose-500/70 hover:border-rose-400',
    glow: 'shadow-[0_0_25px_-5px_rgba(244,63,94,0.45)]',
    icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />,
    label: 'Alarm',
  },
};

export const ProcessFlowDiagram: React.FC<ProcessFlowDiagramProps> = ({
  latestByStage,
  selectedStage,
  onSelectStage,
  isRunning,
}) => {
  const intakeTurb = latestByStage.intake.turbidity;
  const prodTurb = latestByStage.reservoir.turbidity;
  const removalEfficiency =
    intakeTurb > 0 ? Math.max(0, ((intakeTurb - prodTurb) / intakeTurb) * 100) : 0;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 sm:p-5 backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5 sm:mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Skema Alir Proses SCADA IPA
            </span>
            <span className="hidden sm:inline text-xs text-slate-500">
              • Klik unit proses untuk inspeksi detail
            </span>
          </div>
          <h2 className="text-sm sm:text-base font-semibold text-slate-100 mt-0.5">
            Rantai Pengolahan Air Baku hingga Distribusi
          </h2>
        </div>

        {/* 2-col compact KPI summary on mobile, inline on desktop */}
        <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3">
          <div className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-2.5">
            <span className="text-[10px] sm:text-xs text-slate-400">Efisiensi Jernih</span>
            <span className="font-mono-num text-xs sm:text-sm font-bold text-cyan-400">
              {removalEfficiency.toFixed(1)}%
            </span>
          </div>
          <div className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-2.5">
            <span className="text-[10px] sm:text-xs text-slate-400">Debit Produksi</span>
            <span className="font-mono-num text-xs sm:text-sm font-bold text-emerald-400">
              {latestByStage.reservoir.flowRate.toFixed(1)} L/dtk
            </span>
          </div>
        </div>
      </div>

      {/* Quick 1-Tap Stage Switcher Pills for Mobile (< md) */}
      <div className="md:hidden grid grid-cols-4 gap-1.5 p-1 mb-3 rounded-xl bg-slate-950 border border-slate-800">
        {STAGE_ORDER.map((stageId, idx) => {
          const cfg = STAGE_CONFIGS[stageId];
          const sev = evaluateStageOverall(latestByStage[stageId]);
          const isSelected = selectedStage === stageId;
          return (
            <button
              key={stageId}
              type="button"
              onClick={() => onSelectStage(stageId)}
              className={`relative py-2 px-1 rounded-lg text-center transition-all cursor-pointer ${
                isSelected
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 shadow-sm'
                  : 'text-slate-400 active:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                <span className="text-[10px] font-mono-num opacity-75">0{idx + 1}</span>
                <span className={`w-1.5 h-1.5 rounded-full ${SEVERITY_STYLES[sev].dot}`} />
              </div>
              <div className="text-[11px] font-semibold truncate mt-0.5">{cfg.shortName}</div>
            </button>
          );
        })}
      </div>

      {/* Mobile: Horizontal Snap Carousel | Tablet & Desktop: 2/4-Col SCADA Grid */}
      <div className="flex md:grid md:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-1 md:pb-0 relative">
        {STAGE_ORDER.map((stageId, index) => {
          const cfg = STAGE_CONFIGS[stageId];
          const reading = latestByStage[stageId];
          const severity = evaluateStageOverall(reading);
          const sevStyle = SEVERITY_STYLES[severity];
          const isSelected = selectedStage === stageId;

          return (
            <div
              key={stageId}
              className="relative flex items-stretch shrink-0 w-[84%] xs:w-[75%] sm:w-[65%] md:w-auto snap-center"
            >
              <button
                type="button"
                onClick={() => onSelectStage(stageId)}
                className={`w-full text-left rounded-xl p-3.5 sm:p-4 transition-all duration-200 border relative overflow-hidden cursor-pointer active:scale-[0.99] ${
                  isSelected
                    ? 'bg-gradient-to-b from-cyan-950/60 to-slate-900 border-cyan-400 ring-1 ring-cyan-400/40 shadow-[0_0_24px_-6px_rgba(34,211,238,0.35)]'
                    : `bg-slate-950/70 ${sevStyle.border} ${sevStyle.glow}`
                }`}
              >
                {/* Step number & status badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center border shrink-0 ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      {STAGE_ICONS[stageId]}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] sm:text-[11px] font-medium text-slate-400">
                        TAHAP 0{index + 1}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-100 leading-tight truncate">
                        {cfg.name}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium border shrink-0 ${sevStyle.badge}`}
                  >
                    {sevStyle.icon}
                    {sevStyle.label}
                  </span>
                </div>

                {/* Mini telemetry readings */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Kekeruhan</div>
                    <div className="font-mono-num text-xs sm:text-sm font-bold text-slate-100 mt-0.5">
                      {reading.turbidity.toFixed(2)}
                      <span className="text-[10px] font-normal text-slate-400 ml-0.5">NTU</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">pH Air</div>
                    <div className="font-mono-num text-xs sm:text-sm font-bold text-slate-100 mt-0.5">
                      {reading.ph.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    {cfg.hasChlorine ? (
                      <>
                        <div className="text-[10px] uppercase text-cyan-400">Sisa Klor</div>
                        <div className="font-mono-num text-xs sm:text-sm font-bold text-cyan-300 mt-0.5">
                          {reading.freeChlorine.toFixed(2)}
                          <span className="text-[10px] font-normal text-slate-400 ml-0.5">mg/L</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-[10px] uppercase text-slate-400">Debit</div>
                        <div className="font-mono-num text-xs sm:text-sm font-bold text-slate-100 mt-0.5">
                          {Math.round(reading.flowRate)}
                          <span className="text-[10px] font-normal text-slate-400 ml-0.5">L/s</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Mini level progress bar */}
                <div className="mt-2.5 sm:mt-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span className="truncate pr-2">{cfg.levelLabel}</span>
                    <span className="font-mono-num text-slate-300 shrink-0">
                      {reading.reservoirLevel.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(5, reading.reservoirLevel))}%` }}
                    />
                  </div>
                </div>
              </button>

              {/* Pipe connector on XL screens */}
              {index < STAGE_ORDER.length - 1 && (
                <div className="hidden xl:flex items-center justify-center w-0 relative z-10">
                  <div
                    className={`translate-x-2 w-5 h-5 rounded-full bg-slate-900 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow ${
                      isRunning ? 'animate-pulse' : 'opacity-50'
                    }`}
                  >
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="md:hidden text-center text-[10px] text-slate-500 mt-1.5">
        Geser kartu atau ketuk tab tahap di atas untuk berpindah unit proses
      </div>
    </div>
  );
};
