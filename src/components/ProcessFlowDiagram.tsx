import React from 'react';
import { CheckCircle2, AlertTriangle, ShieldAlert, ArrowRight } from 'lucide-react';
import { AlertSeverity, StageId, WaterReading } from '../types/water';
import { STAGE_CONFIGS, STAGE_ORDER, evaluateStageOverall } from '../data/standards';

interface ProcessFlowDiagramProps {
  latestByStage: Record<StageId, WaterReading>;
  selectedStage: StageId;
  onSelectStage: (stage: StageId) => void;
}

const STATUS_META: Record<
  AlertSeverity,
  { dot: string; pill: string; label: string; icon: React.ReactNode }
> = {
  normal: {
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    label: 'Normal',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
  },
  warning: {
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    label: 'Waspada',
    icon: <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
  },
  critical: {
    dot: 'bg-rose-500 animate-ping',
    pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40',
    label: 'Alarm',
    icon: <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
  },
};

export const ProcessFlowDiagram: React.FC<ProcessFlowDiagramProps> = ({
  latestByStage,
  selectedStage,
  onSelectStage,
}) => {
  const intake = latestByStage.intake;
  const prod = latestByStage.reservoir;
  const prodStatus = evaluateStageOverall(prod);
  const removalEfficiency =
    intake.turbidity > 0
      ? Math.max(0, ((intake.turbidity - prod.turbidity) / intake.turbidity) * 100)
      : 0;

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4 transition-colors">
      {/* Top Executive Summary Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          {STATUS_META[prodStatus].icon}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Kualitas Air Produksi:
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${STATUS_META[prodStatus].pill}`}
              >
                {prodStatus === 'normal'
                  ? 'Aman • Sesuai Baku Mutu'
                  : prodStatus === 'warning'
                  ? 'Perlu Perhatian Operator'
                  : 'Melewati Ambang Baku Mutu'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ketuk salah satu tahap proses di bawah untuk melihat detail parameternya
            </p>
          </div>
        </div>

        {/* 3 Key Plant KPIs */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 bg-slate-50 dark:bg-slate-950/70 rounded-xl p-2.5 sm:px-4 border border-slate-200/70 dark:border-slate-800">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Penjernihan</div>
            <div className="font-mono-num text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
              {removalEfficiency.toFixed(1)}%
            </div>
          </div>
          <div className="border-l border-slate-200 dark:border-slate-800 pl-2.5 sm:pl-4">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Debit Produksi</div>
            <div className="font-mono-num text-xs sm:text-sm font-bold text-sky-700 dark:text-sky-400">
              {prod.flowRate.toFixed(1)}{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">L/s</span>
            </div>
          </div>
          <div className="border-l border-slate-200 dark:border-slate-800 pl-2.5 sm:pl-4">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Reservoir</div>
            <div className="font-mono-num text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
              {prod.reservoirLevel.toFixed(0)}%
            </div>
          </div>
        </div>
      </div>

      {/* Unified 4-Stage Pipeline Selector (2x2 on Phone, 1x4 on Desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {STAGE_ORDER.map((stageId, index) => {
          const cfg = STAGE_CONFIGS[stageId];
          const reading = latestByStage[stageId];
          const severity = evaluateStageOverall(reading);
          const isSelected = selectedStage === stageId;

          return (
            <div key={stageId} className="relative flex items-stretch">
              <button
                type="button"
                onClick={() => onSelectStage(stageId)}
                className={`w-full text-left rounded-xl p-3 sm:p-3.5 transition-all border cursor-pointer active:scale-[0.99] ${
                  isSelected
                    ? 'bg-sky-50/70 border-sky-500 ring-2 ring-sky-500/15 dark:bg-sky-500/10 dark:border-sky-400 dark:ring-sky-400/20'
                    : severity === 'critical'
                    ? 'bg-rose-50/40 border-rose-300 hover:border-rose-400 dark:bg-rose-950/30 dark:border-rose-500/50'
                    : severity === 'warning'
                    ? 'bg-amber-50/40 border-amber-300 hover:border-amber-400 dark:bg-amber-950/25 dark:border-amber-500/50'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 dark:bg-slate-950/50 dark:border-slate-800 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <span
                    className={`text-xs font-semibold truncate ${
                      isSelected
                        ? 'text-sky-800 dark:text-sky-300'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {index + 1}. {cfg.shortName}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <span className={`w-2 h-2 rounded-full ${STATUS_META[severity].dot}`} />
                    <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      {STATUS_META[severity].label}
                    </span>
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-1">
                  <div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500">Kekeruhan</div>
                    <div className="font-mono-num text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                      {reading.turbidity.toFixed(2)}
                      <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400 ml-0.5">
                        NTU
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 dark:text-slate-500">
                      {cfg.hasChlorine ? 'Sisa Klor' : 'pH Air'}
                    </div>
                    <div className="font-mono-num text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {cfg.hasChlorine
                        ? `${reading.freeChlorine.toFixed(2)} mg/L`
                        : reading.ph.toFixed(2)}
                    </div>
                  </div>
                </div>
              </button>

              {index < STAGE_ORDER.length - 1 && (
                <div className="hidden lg:flex items-center justify-center w-0 relative z-10">
                  <div className="translate-x-1.5 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 shadow-2xs">
                    <ArrowRight className="w-2.5 h-2.5" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
