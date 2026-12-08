import React, { useState } from 'react';
import {
  Download,
  PlusCircle,
  CheckCheck,
  AlertTriangle,
  ShieldAlert,
  BookOpen,
  Cpu,
} from 'lucide-react';
import { AlarmEvent, StageId, WaterReading } from '../types/water';
import { PERMENKES_STANDARDS, STAGE_CONFIGS, STAGE_ORDER } from '../data/standards';
import { exportReadingsToCsv } from '../utils/simulator';

interface DataLogsProps {
  allLogs: WaterReading[];
  onOpenManualModal: () => void;
}

export const DataLogsPanel: React.FC<DataLogsProps> = ({ allLogs, onOpenManualModal }) => {
  const [stageFilter, setStageFilter] = useState<StageId | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'manual' | 'sensor'>('all');

  const filtered = allLogs.filter((r) => {
    if (stageFilter !== 'all' && r.stage !== stageFilter) return false;
    if (sourceFilter !== 'all' && r.source !== sourceFilter) return false;
    return true;
  });

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="p-3.5 sm:p-5 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-slate-100">
            Log Riwayat Pembacaan Sensor & Uji Lab
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400">
            Rekaman telemetri & pencatatan shift ({filtered.length} entri ditampilkan)
          </p>
        </div>

        {/* Neat 2x2 grid on smartphones, inline flex on tablet/desktop */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as StageId | 'all')}
            className="w-full sm:w-auto rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-2 sm:py-1.5 text-xs text-slate-200"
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
            className="w-full sm:w-auto rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-2 sm:py-1.5 text-xs text-slate-200"
          >
            <option value="all">Semua Sumber</option>
            <option value="manual">Uji Lab Manual</option>
            <option value="sensor">Sensor Online</option>
          </select>

          <button
            type="button"
            onClick={onOpenManualModal}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 active:bg-cyan-500/30 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Input Uji Lab</span>
          </button>

          <button
            type="button"
            onClick={() => exportReadingsToCsv(filtered)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 active:bg-emerald-500/30 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh CSV</span>
          </button>
        </div>
      </div>

      {/* MOBILE VIEW (< md): Easy-to-read Log Cards without horizontal scrolling */}
      <div className="md:hidden p-3.5 space-y-2.5 max-h-[65vh] overflow-y-auto">
        {filtered.slice(0, 50).map((r) => {
          const hasCl = STAGE_CONFIGS[r.stage].hasChlorine;
          return (
            <div
              key={r.id}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xs font-semibold text-slate-200">
                    {r.timestamp}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-cyan-300 text-[11px] font-semibold">
                    {STAGE_CONFIGS[r.stage].shortName}
                  </span>
                </div>
                {r.source === 'manual' ? (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-semibold">
                    Uji Lab
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800 text-[10px]">
                    Sensor
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-slate-800/70 text-[11px]">
                <div>
                  <span className="text-slate-400 block text-[10px]">Kekeruhan</span>
                  <span className="font-mono-num font-semibold text-slate-100">
                    {r.turbidity.toFixed(2)} NTU
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">pH Air</span>
                  <span className="font-mono-num font-semibold text-slate-100">
                    {r.ph.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    {hasCl ? 'Sisa Klor' : 'Debit'}
                  </span>
                  <span className="font-mono-num font-semibold text-slate-100">
                    {hasCl ? `${r.freeChlorine.toFixed(2)} mg/L` : `${r.flowRate.toFixed(0)} L/s`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">TDS / DHL</span>
                  <span className="font-mono-num text-slate-200">
                    {r.tds} / {r.conductivity}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Suhu</span>
                  <span className="font-mono-num text-slate-200">{r.temperature.toFixed(1)}°C</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Level Bak</span>
                  <span className="font-mono-num text-slate-200">
                    {r.reservoirLevel.toFixed(1)}%
                  </span>
                </div>
              </div>

              {r.source === 'manual' && (
                <div className="text-[11px] text-amber-200/90 bg-amber-500/10 rounded-lg px-2.5 py-1.5">
                  <span className="font-semibold">{r.operatorName || 'Operator'}:</span>{' '}
                  {r.notes || 'Uji sampel berkala'}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* DESKTOP VIEW (>= md): Full 11-column Data Table */}
      <div className="hidden md:block overflow-x-auto max-h-[460px]">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-slate-400 uppercase sticky top-0 z-10 border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Waktu</th>
              <th className="py-3 px-4">Tahap IPA</th>
              <th className="py-3 px-4">Sumber</th>
              <th className="py-3 px-4">Kekeruhan</th>
              <th className="py-3 px-4">pH</th>
              <th className="py-3 px-4">Sisa Klor</th>
              <th className="py-3 px-4">TDS / EC</th>
              <th className="py-3 px-4">Suhu</th>
              <th className="py-3 px-4">Debit</th>
              <th className="py-3 px-4">Level</th>
              <th className="py-3 px-4">Catatan / Petugas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.slice(0, 80).map((r) => (
              <tr key={r.id} className="hover:bg-slate-800/30">
                <td className="py-2.5 px-4 font-mono-num text-slate-300">{r.timestamp}</td>
                <td className="py-2.5 px-4 font-medium text-slate-200">
                  {STAGE_CONFIGS[r.stage].shortName}
                </td>
                <td className="py-2.5 px-4">
                  {r.source === 'manual' ? (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-medium">
                      Uji Lab
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300">
                      Sensor
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-4 font-mono-num text-slate-100">
                  {r.turbidity.toFixed(2)} NTU
                </td>
                <td className="py-2.5 px-4 font-mono-num text-slate-100">{r.ph.toFixed(2)}</td>
                <td className="py-2.5 px-4 font-mono-num text-slate-100">
                  {STAGE_CONFIGS[r.stage].hasChlorine ? `${r.freeChlorine.toFixed(2)} mg/L` : '—'}
                </td>
                <td className="py-2.5 px-4 font-mono-num text-slate-200">
                  {r.tds} mg/L <span className="text-slate-500">({r.conductivity} µS)</span>
                </td>
                <td className="py-2.5 px-4 font-mono-num text-slate-300">
                  {r.temperature.toFixed(1)} °C
                </td>
                <td className="py-2.5 px-4 font-mono-num text-slate-200">
                  {r.flowRate.toFixed(1)} L/s
                </td>
                <td className="py-2.5 px-4 font-mono-num text-slate-200">
                  {r.reservoirLevel.toFixed(1)}%
                </td>
                <td className="py-2.5 px-4 text-slate-400 max-w-xs truncate">
                  {r.source === 'manual'
                    ? `${r.operatorName || 'Operator'}: ${r.notes || ''}`
                    : 'Telemetri SCADA otomatis'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface AlarmsAndStandardsProps {
  alarms: AlarmEvent[];
  onAcknowledge: (id: string) => void;
  onAcknowledgeAll: () => void;
}

export const AlarmsAndStandardsPanel: React.FC<AlarmsAndStandardsProps> = ({
  alarms,
  onAcknowledge,
  onAcknowledgeAll,
}) => {
  const unackedCount = alarms.filter((a) => !a.acknowledged).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Alarm Log */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-4">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex flex-wrap items-center gap-2">
              <span>Pusat Peringatan Dini & Rekomendasi SOP</span>
              {unackedCount > 0 && (
                <span className="px-2 py-0.5 text-[11px] rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  {unackedCount} Aktif
                </span>
              )}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400">
              Deteksi otomatis anomali kualitas air beserta panduan korektif operator
            </p>
          </div>

          {unackedCount > 0 && (
            <button
              type="button"
              onClick={onAcknowledgeAll}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-slate-800 active:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
              Konfirmasi Semua Alarm
            </button>
          )}
        </div>

        {alarms.length === 0 ? (
          <div className="py-8 sm:py-10 px-4 text-center border border-dashed border-slate-800 rounded-xl">
            <p className="text-xs sm:text-sm text-emerald-400 font-medium">
              Seluruh parameter IPA beroperasi dalam rentang aman.
            </p>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-1">
              Ketuk ikon kontrol di kanan atas untuk menguji skenario gangguan kualitas air.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[55vh] sm:max-h-96 overflow-y-auto pr-0.5">
            {alarms.map((alm) => (
              <div
                key={alm.id}
                className={`p-3 sm:p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                  alm.acknowledged
                    ? 'bg-slate-950/50 border-slate-800 opacity-60'
                    : alm.severity === 'critical'
                    ? 'bg-rose-950/20 border-rose-500/40'
                    : 'bg-amber-950/20 border-amber-500/40'
                }`}
              >
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <div className="mt-0.5 shrink-0">
                    {alm.severity === 'critical' ? (
                      <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="font-mono-num text-[11px] text-slate-400">
                        {alm.timestamp}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
                        {STAGE_CONFIGS[alm.stage].shortName}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-100">
                        {alm.parameter}:{' '}
                        <span
                          className={
                            alm.severity === 'critical' ? 'text-rose-300' : 'text-amber-300'
                          }
                        >
                          {alm.value}
                        </span>
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-300 mt-1 leading-relaxed">
                      <span className="text-cyan-400 font-medium">SOP Tindakan: </span>
                      {alm.recommendation}
                    </p>
                  </div>
                </div>

                {!alm.acknowledged ? (
                  <button
                    type="button"
                    onClick={() => onAcknowledge(alm.id)}
                    className="w-full sm:w-auto shrink-0 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold bg-slate-800 active:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                  >
                    Konfirmasi (ACK)
                  </button>
                ) : (
                  <span className="shrink-0 text-[11px] text-emerald-400 font-medium">
                    Dikonfirmasi
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Permenkes Reference & IoT API Ready Schema */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-semibold text-slate-100">
              Acuan Baku Mutu Air Minum (Permenkes RI No. 2/2023)
            </h3>
          </div>

          {/* Mobile Stacked Cards (< md) */}
          <div className="md:hidden space-y-2.5">
            {PERMENKES_STANDARDS.map((item) => (
              <div
                key={item.parameter}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-1.5"
              >
                <div className="text-xs font-semibold text-slate-100">{item.parameter}</div>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 font-mono-num">
                    Baku Mutu: {item.standard}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 font-mono-num">
                    Target IPA: {item.targetIpa}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed pt-0.5">
                  {item.sopAction}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-slate-400 uppercase border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Parameter</th>
                  <th className="py-2.5 px-3">Baku Mutu</th>
                  <th className="py-2.5 px-3">Target Internal IPA</th>
                  <th className="py-2.5 px-3">Panduan Kendali Proses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {PERMENKES_STANDARDS.map((item) => (
                  <tr key={item.parameter}>
                    <td className="py-2.5 px-3 font-medium text-slate-200">{item.parameter}</td>
                    <td className="py-2.5 px-3 font-mono-num text-emerald-300">{item.standard}</td>
                    <td className="py-2.5 px-3 font-mono-num text-cyan-300">{item.targetIpa}</td>
                    <td className="py-2.5 px-3 text-slate-400">{item.sopAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Ready-for-IoT Integration Spec */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="w-4 h-4 text-emerald-400 shrink-0" />
              <h3 className="text-sm font-semibold text-slate-100">
                Siap Integrasi Sensor IoT / PLC SCADA
              </h3>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Struktur payload JSON standar untuk menghubungkan gateway Modbus/MQTT atau REST API sensor kualitas air:
            </p>
            <pre className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[11px] font-mono-num text-cyan-300 overflow-x-auto leading-relaxed">
{`{
  "stage": "reservoir",
  "source": "sensor",
  "turbidity": 0.45,
  "ph": 7.22,
  "freeChlorine": 0.48,
  "tds": 172,
  "conductivity": 345,
  "temperature": 26.9,
  "flowRate": 248.5,
  "reservoirLevel": 76.4
}`}
            </pre>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800">
            Mendukung protokol WebSocket, MQTT-over-WSS, maupun polling REST endpoint dari data logger IPA.
          </p>
        </div>
      </div>
    </div>
  );
};
