import React, { useState } from 'react';
import {
  Download,
  PlusCircle,
  CheckCheck,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
} from 'lucide-react';
import { AlarmEvent, StageId, WaterReading } from '../types/water';
import { STAGE_CONFIGS, STAGE_ORDER } from '../data/standards';
import { exportReadingsToCsv } from '../utils/simulator';

interface HistoryAndAlarmsProps {
  allLogs: WaterReading[];
  alarms: AlarmEvent[];
  onOpenManualModal: () => void;
  onAcknowledge: (id: string) => void;
  onAcknowledgeAll: () => void;
}

export const HistoryAndAlarmsPanel: React.FC<HistoryAndAlarmsProps> = ({
  allLogs,
  alarms,
  onOpenManualModal,
  onAcknowledge,
  onAcknowledgeAll,
}) => {
  const [stageFilter, setStageFilter] = useState<StageId | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'manual' | 'sensor'>('all');
  const [showApiSpec, setShowApiSpec] = useState(false);

  const unackedCount = alarms.filter((a) => !a.acknowledged).length;

  const filtered = allLogs.filter((r) => {
    if (stageFilter !== 'all' && r.stage !== stageFilter) return false;
    if (sourceFilter !== 'all' && r.source !== sourceFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* 1. Compact Alarm & SOP Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              Peringatan & Rekomendasi SOP
            </h2>
            {unackedCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300">
                {unackedCount} Aktif
              </span>
            )}
          </div>

          {unackedCount > 0 && (
            <button
              type="button"
              onClick={onAcknowledgeAll}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Konfirmasi Semua
            </button>
          )}
        </div>

        {alarms.length === 0 ? (
          <div className="flex items-center gap-2.5 py-3 px-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Tidak ada peringatan. Seluruh tahap proses beroperasi normal.</span>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {alarms.map((alm) => (
              <div
                key={alm.id}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  alm.acknowledged
                    ? 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 opacity-60'
                    : alm.severity === 'critical'
                    ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-500/40'
                    : 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-500/40'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {alm.severity === 'critical' ? (
                    <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-mono-num text-slate-500 dark:text-slate-400">
                        {alm.timestamp}
                      </span>
                      <span className="font-semibold px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                        {STAGE_CONFIGS[alm.stage].shortName}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {alm.parameter}: {alm.value}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      <span className="font-semibold text-slate-800 dark:text-sky-300">SOP: </span>
                      {alm.recommendation}
                    </p>
                  </div>
                </div>

                {!alm.acknowledged ? (
                  <button
                    type="button"
                    onClick={() => onAcknowledge(alm.id)}
                    className="w-full sm:w-auto shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-2xs cursor-pointer"
                  >
                    Konfirmasi
                  </button>
                ) : (
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium shrink-0">
                    Selesai
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Clean Data Logs Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden transition-colors">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              Riwayat Pembacaan Sensor & Uji Lab
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Menampilkan {Math.min(filtered.length, 60)} dari {filtered.length} catatan terbaru
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as StageId | 'all')}
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 sm:py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="all">Semua Tahap</option>
              {STAGE_ORDER.map((st) => (
                <option key={st} value={st}>
                  {STAGE_CONFIGS[st].shortName}
                </option>
              ))}
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'all' | 'manual' | 'sensor')}
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 sm:py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="all">Semua Sumber</option>
              <option value="manual">Uji Lab Manual</option>
              <option value="sensor">Sensor Online</option>
            </select>

            <button
              type="button"
              onClick={onOpenManualModal}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Input Lab</span>
            </button>

            <button
              type="button"
              onClick={() => exportReadingsToCsv(filtered)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="md:hidden p-3.5 space-y-2.5 max-h-[60vh] overflow-y-auto">
          {filtered.slice(0, 40).map((r) => {
            const hasCl = STAGE_CONFIGS[r.stage].hasChlorine;
            return (
              <div
                key={r.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-3 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {r.timestamp}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-semibold">
                      {STAGE_CONFIGS[r.stage].shortName}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      r.source === 'manual'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        : 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                    }`}
                  >
                    {r.source === 'manual' ? 'Uji Lab' : 'Sensor'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-slate-200/60 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-400 dark:text-slate-500 block text-[10px]">
                      Kekeruhan
                    </span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                      {r.turbidity.toFixed(2)} NTU
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-slate-500 block text-[10px]">pH</span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                      {r.ph.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-slate-500 block text-[10px]">
                      {hasCl ? 'Sisa Klor' : 'Debit'}
                    </span>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                      {hasCl ? `${r.freeChlorine.toFixed(2)} mg/L` : `${r.flowRate.toFixed(1)} L/s`}
                    </span>
                  </div>
                </div>

                {r.source === 'manual' && (
                  <div className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 rounded-lg px-2.5 py-1.5">
                    <span className="font-semibold">{r.operatorName || 'Operator'}:</span>{' '}
                    {r.notes || 'Uji sampel berkala'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto max-h-[420px]">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 sticky top-0 border-b border-slate-200/80 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Waktu</th>
                <th className="py-2.5 px-4 font-semibold">Tahap</th>
                <th className="py-2.5 px-4 font-semibold">Sumber</th>
                <th className="py-2.5 px-4 font-semibold">Kekeruhan</th>
                <th className="py-2.5 px-4 font-semibold">pH</th>
                <th className="py-2.5 px-4 font-semibold">Sisa Klor</th>
                <th className="py-2.5 px-4 font-semibold">TDS / DHL</th>
                <th className="py-2.5 px-4 font-semibold">Debit</th>
                <th className="py-2.5 px-4 font-semibold">Level</th>
                <th className="py-2.5 px-4 font-semibold">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filtered.slice(0, 60).map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-4 font-mono-num text-slate-600 dark:text-slate-400">
                    {r.timestamp}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-200">
                    {STAGE_CONFIGS[r.stage].shortName}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        r.source === 'manual'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {r.source === 'manual' ? 'Uji Lab' : 'Sensor'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono-num font-medium text-slate-900 dark:text-slate-100">
                    {r.turbidity.toFixed(2)} NTU
                  </td>
                  <td className="py-2.5 px-4 font-mono-num text-slate-800 dark:text-slate-200">
                    {r.ph.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-4 font-mono-num text-slate-800 dark:text-slate-200">
                    {STAGE_CONFIGS[r.stage].hasChlorine ? `${r.freeChlorine.toFixed(2)} mg/L` : '—'}
                  </td>
                  <td className="py-2.5 px-4 font-mono-num text-slate-700 dark:text-slate-300">
                    {r.tds} mg/L ({r.conductivity} µS)
                  </td>
                  <td className="py-2.5 px-4 font-mono-num text-slate-700 dark:text-slate-300">
                    {r.flowRate.toFixed(1)} L/s
                  </td>
                  <td className="py-2.5 px-4 font-mono-num text-slate-700 dark:text-slate-300">
                    {r.reservoirLevel.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                    {r.source === 'manual'
                      ? `${r.operatorName || 'Operator'}: ${r.notes || ''}`
                      : 'Telemetri otomatis'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Collapsible Technical IoT Format */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs transition-colors">
        <button
          type="button"
          onClick={() => setShowApiSpec((v) => !v)}
          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
            <Cpu className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Format Integrasi Sensor IoT / Gateway SCADA (JSON)</span>
          </div>
          {showApiSpec ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {showApiSpec && (
          <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800">
            <pre className="bg-slate-950 text-sky-300 rounded-xl p-3.5 text-xs font-mono-num overflow-x-auto border border-slate-800">
{`{
  "stage": "reservoir",
  "turbidity": 0.45,
  "ph": 7.22,
  "freeChlorine": 0.48,
  "tds": 172,
  "conductivity": 345,
  "temperature": 26.9,
  "flowRate": 49.8,
  "reservoirLevel": 76.4
}`}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
