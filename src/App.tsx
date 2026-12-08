import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  PlusCircle,
  Download,
  Bell,
  LayoutDashboard,
  GitCompare,
  ClipboardList,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import logoTrs from './assets/logo-trs.png';
import { AlarmEvent, ScenarioMode, StageId, WaterReading } from './types/water';
import { STAGE_ORDER } from './data/standards';
import {
  detectAlarmsFromReading,
  exportReadingsToCsv,
  generateInitialHistory,
  generateNextReading,
} from './utils/simulator';
import { ProcessFlowDiagram } from './components/ProcessFlowDiagram';
import { StageMetricsGrid } from './components/StageMetricsGrid';
import { TrendCharts } from './components/TrendCharts';
import { StageComparisonMatrix } from './components/StageComparisonMatrix';
import { AlarmsAndStandardsPanel, DataLogsPanel } from './components/DataLogsAndAlarms';
import { ManualInputModal } from './components/ManualInputModal';

type NavTab = 'overview' | 'comparison' | 'logs' | 'alarms';

const STORAGE_MANUAL_KEY = 'ipa_manual_readings_v1';

export default function App() {
  const [historyByStage, setHistoryByStage] = useState<Record<StageId, WaterReading[]>>(() =>
    generateInitialHistory(22)
  );
  const [manualLogs, setManualLogs] = useState<WaterReading[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MANUAL_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [alarms, setAlarms] = useState<AlarmEvent[]>([]);
  const [selectedStage, setSelectedStage] = useState<StageId>('reservoir');
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [scenario, setScenario] = useState<ScenarioMode>('normal');
  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);
  const [showMobileControls, setShowMobileControls] = useState<boolean>(false);

  // Persist manual operator logs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MANUAL_KEY, JSON.stringify(manualLogs.slice(0, 100)));
    } catch {
      // ignore storage quota errors
    }
  }, [manualLogs]);

  // Real-time SCADA simulation loop (every 3 seconds)
  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      const now = new Date();
      const newAlarmsBatch: AlarmEvent[] = [];

      setHistoryByStage((prev) => {
        const updated: Record<StageId, WaterReading[]> = {
          intake: [...prev.intake],
          sedimentasi: [...prev.sedimentasi],
          filtrasi: [...prev.filtrasi],
          reservoir: [...prev.reservoir],
        };

        for (const stage of STAGE_ORDER) {
          const list = updated[stage];
          const last = list[list.length - 1];
          const next = generateNextReading(stage, last, scenario, now);
          updated[stage] = [...list.slice(-24), next];

          const detected = detectAlarmsFromReading(next);
          if (detected.length > 0) {
            newAlarmsBatch.push(...detected);
          }
        }
        return updated;
      });

      if (newAlarmsBatch.length > 0) {
        setAlarms((prevAlarms) => {
          const filteredNew = newAlarmsBatch.filter(
            (na) =>
              !prevAlarms.some(
                (pa) =>
                  !pa.acknowledged &&
                  pa.stage === na.stage &&
                  pa.parameter === na.parameter &&
                  pa.severity === na.severity
              )
          );
          if (filteredNew.length === 0) return prevAlarms;
          return [...filteredNew, ...prevAlarms].slice(0, 50);
        });
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [isRunning, scenario]);

  const latestByStage: Record<StageId, WaterReading> = useMemo(
    () => ({
      intake: historyByStage.intake[historyByStage.intake.length - 1],
      sedimentasi: historyByStage.sedimentasi[historyByStage.sedimentasi.length - 1],
      filtrasi: historyByStage.filtrasi[historyByStage.filtrasi.length - 1],
      reservoir: historyByStage.reservoir[historyByStage.reservoir.length - 1],
    }),
    [historyByStage]
  );

  const combinedLogs = useMemo(() => {
    const sensorLogs = STAGE_ORDER.flatMap((st) => historyByStage[st]);
    const merged = [...manualLogs, ...sensorLogs];
    return merged.sort((a, b) => b.isoTime.localeCompare(a.isoTime));
  }, [historyByStage, manualLogs]);

  const handleManualSubmit = (reading: WaterReading) => {
    setManualLogs((prev) => [reading, ...prev]);
    setHistoryByStage((prev) => ({
      ...prev,
      [reading.stage]: [...prev[reading.stage].slice(-24), reading],
    }));
    setSelectedStage(reading.stage);

    const detected = detectAlarmsFromReading(reading);
    if (detected.length > 0) {
      setAlarms((prev) => [...detected, ...prev].slice(0, 50));
    }
  };

  const handleAcknowledge = (id: string) => {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
  };

  const handleAcknowledgeAll = () => {
    setAlarms((prev) => prev.map((a) => ({ ...a, acknowledged: true })));
  };

  const unackedAlarms = alarms.filter((a) => !a.acknowledged);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top SCADA Header */}
      <header className="sticky top-0 z-30 bg-slate-950/92 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between gap-2.5">
          {/* Brand Title */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white p-1 flex items-center justify-center shadow-lg shadow-cyan-500/15 ring-1 ring-slate-200/20 overflow-hidden shrink-0">
              <img
                src={logoTrs}
                alt="Logo Perumda TRS"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="text-sm sm:text-lg font-bold tracking-tight text-white truncate">
                  Perumda TRS - Monitoring IPA
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold border shrink-0 ${
                    isRunning
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
                    }`}
                  />
                  <span className="hidden xs:inline sm:inline">
                    {isRunning ? 'LIVE' : 'PAUSED'}
                  </span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                IPA Utama • Kapasitas 250 L/detik
              </p>
            </div>
          </div>

          {/* Mobile Quick Actions (visible < lg) */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsManualModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500 active:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Uji Lab</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMobileControls((v) => !v)}
              aria-label="Kontrol Simulasi & Ekspor"
              className={`relative p-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                showMobileControls || scenario !== 'normal'
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              <Sliders className="w-4 h-4" />
              {scenario !== 'normal' && (
                <span className="w-2 h-2 rounded-full bg-amber-400 absolute -top-0.5 -right-0.5" />
              )}
            </button>
          </div>

          {/* Desktop Control Actions (visible >= lg) */}
          <div className="hidden lg:flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs text-slate-400">Simulasi Kondisi:</span>
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value as ScenarioMode)}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="normal" className="bg-slate-900">
                  Operasi Normal
                </option>
                <option value="heavy_rain" className="bg-slate-900">
                  Hujan Deras Hulu (Kekeruhan Tinggi)
                </option>
                <option value="low_chlorine" className="bg-slate-900">
                  Gangguan Dosing Klorin (&lt; 0.2 mg/L)
                </option>
                <option value="filter_clog" className="bg-slate-900">
                  Filter Pasir Jenuh (Perlu Backwash)
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 cursor-pointer transition-colors"
            >
              {isRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-400" />
                  Jeda
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  Lanjutkan
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsManualModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20 cursor-pointer transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Input Uji Lab
            </button>

            <button
              type="button"
              onClick={() => exportReadingsToCsv(combinedLogs)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 cursor-pointer transition-colors"
              title="Ekspor Log Kualitas Air ke CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Control Drawer (< lg) */}
        {showMobileControls && (
          <div className="lg:hidden px-3.5 pb-3 pt-1 border-t border-slate-900 bg-slate-950/95 space-y-2.5">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Uji Skenario Operasional / Gangguan
              </label>
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value as ScenarioMode)}
                className="w-full rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value="normal">Operasi Normal</option>
                <option value="heavy_rain">Hujan Deras Hulu (Kekeruhan Tinggi)</option>
                <option value="low_chlorine">Gangguan Dosing Klorin (&lt; 0.2 mg/L)</option>
                <option value="filter_clog">Filter Pasir Jenuh (Perlu Backwash)</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium bg-slate-900 active:bg-slate-800 text-slate-200 border border-slate-800 cursor-pointer"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-amber-400" />
                    Jeda Telemetri
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                    Lanjutkan Live
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => exportReadingsToCsv(combinedLogs)}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium bg-slate-900 active:bg-slate-800 text-slate-200 border border-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                Unduh CSV
              </button>
            </div>
          </div>
        )}

        {/* Desktop Navigation Tabs Bar (hidden on mobile because mobile uses bottom nav) */}
        <div className="hidden md:flex max-w-[1440px] mx-auto px-4 sm:px-6 items-center gap-1 overflow-x-auto border-t border-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard & Skema Alir IPA
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('comparison')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'comparison'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <GitCompare className="w-4 h-4" />
            Matriks Perbandingan Tahap
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'logs'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Log Data & Input Operator
            {manualLogs.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-cyan-500/20 text-cyan-300">
                {manualLogs.length} Lab
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('alarms')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'alarms'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bell className="w-4 h-4" />
            Alarm & Baku Mutu Permenkes
            {unackedAlarms.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                {unackedAlarms.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6 pb-24 md:pb-8 space-y-4 sm:space-y-6">
        {/* Active Unacknowledged Alarm Banner */}
        {unackedAlarms.length > 0 && activeTab !== 'alarms' && (
          <div className="rounded-xl bg-rose-950/45 border border-rose-500/50 p-3 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
              <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400 shrink-0 mt-0.5 sm:mt-0 animate-pulse" />
              <div className="leading-snug">
                <span className="font-semibold text-rose-200">
                  {unackedAlarms.length} Alarm Aktif:{' '}
                </span>
                <span className="text-slate-200">
                  {unackedAlarms[0].parameter} ({unackedAlarms[0].value}) —{' '}
                  {unackedAlarms[0].recommendation}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('alarms')}
              className="w-full sm:w-auto py-2 sm:py-1 px-3 rounded-lg text-xs font-semibold bg-rose-500/25 active:bg-rose-500/40 text-rose-100 border border-rose-400/40 cursor-pointer shrink-0"
            >
              Tangani Alarm
            </button>
          </div>
        )}

        {activeTab === 'overview' && (
          <>
            <ProcessFlowDiagram
              latestByStage={latestByStage}
              selectedStage={selectedStage}
              onSelectStage={setSelectedStage}
              isRunning={isRunning}
            />

            <StageMetricsGrid
              reading={latestByStage[selectedStage]}
              reservoirReading={latestByStage.reservoir}
            />

            <TrendCharts
              selectedStage={selectedStage}
              stageHistory={historyByStage[selectedStage]}
              latestByStage={latestByStage}
            />
          </>
        )}

        {activeTab === 'comparison' && (
          <StageComparisonMatrix
            latestByStage={latestByStage}
            onSelectStage={(st) => {
              setSelectedStage(st);
              setActiveTab('overview');
            }}
          />
        )}

        {activeTab === 'logs' && (
          <DataLogsPanel
            allLogs={combinedLogs}
            onOpenManualModal={() => setIsManualModalOpen(true)}
          />
        )}

        {activeTab === 'alarms' && (
          <AlarmsAndStandardsPanel
            alarms={alarms}
            onAcknowledge={handleAcknowledge}
            onAcknowledgeAll={handleAcknowledgeAll}
          />
        )}
      </main>

      {/* Footer (desktop & above bottom nav) */}
      <footer className="hidden md:block border-t border-slate-900 py-4 px-6 text-center text-xs text-slate-500">
        Perumda TRS - Monitoring IPA • Standar Baku Mutu Air Minum Permenkes RI No. 2 Tahun 2023 • Siap Integrasi Telemetri IoT & Input Lab
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Utama Mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800 px-2 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'text-cyan-300 bg-cyan-500/10'
                : 'text-slate-400 active:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('comparison')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'comparison'
                ? 'text-cyan-300 bg-cyan-500/10'
                : 'text-slate-400 active:text-slate-200'
            }`}
          >
            <GitCompare className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Matriks</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'logs'
                ? 'text-cyan-300 bg-cyan-500/10'
                : 'text-slate-400 active:text-slate-200'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Log Data</span>
            {manualLogs.length > 0 && (
              <span className="absolute top-1 right-3 px-1 min-w-[16px] text-center rounded-full text-[9px] font-bold bg-cyan-500/30 text-cyan-200">
                {manualLogs.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('alarms')}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'alarms'
                ? 'text-cyan-300 bg-cyan-500/10'
                : 'text-slate-400 active:text-slate-200'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Alarm</span>
            {unackedAlarms.length > 0 && (
              <span className="absolute top-1 right-3.5 px-1.5 min-w-[16px] text-center rounded-full text-[9px] font-bold bg-rose-500 text-white animate-pulse">
                {unackedAlarms.length}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Manual Lab Entry Modal */}
      <ManualInputModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        defaultStage={selectedStage}
        latestByStage={latestByStage}
        onSubmitReading={handleManualSubmit}
      />
    </div>
  );
}
