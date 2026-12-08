import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  Plus,
  Download,
  LayoutDashboard,
  GitCompare,
  ClipboardList,
  ShieldAlert,
  SlidersHorizontal,
  Sun,
  Moon,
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
import { HistoryAndAlarmsPanel } from './components/DataLogsAndAlarms';
import { ManualInputModal } from './components/ManualInputModal';

type NavTab = 'overview' | 'comparison' | 'history';

const STORAGE_MANUAL_KEY = 'ipa_manual_readings_v1';
const STORAGE_THEME_KEY = 'ipa_theme_v1';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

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
  const [showTools, setShowTools] = useState<boolean>(false);

  // Sync dark mode class on <html> & mobile browser theme-color
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.getElementById('meta-theme-color');
    if (isDark) {
      root.classList.add('dark');
      if (meta) meta.setAttribute('content', '#090d16');
    } else {
      root.classList.remove('dark');
      if (meta) meta.setAttribute('content', '#ffffff');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MANUAL_KEY, JSON.stringify(manualLogs.slice(0, 100)));
    } catch {
      // ignore storage quota errors
    }
  }, [manualLogs]);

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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Minimal, Clean Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2.5 sm:gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white p-0.5 flex items-center justify-center shrink-0 dark:ring-1 dark:ring-slate-700">
              <img
                src={logoTrs}
                alt="Logo Perumda TRS"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  Perumda TRS - Monitoring IPA
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                    isRunning
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                    }`}
                  />
                  {isRunning ? 'Live' : 'Jeda'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Kapasitas Produksi 50 L/detik
              </p>
            </div>
          </div>

          {/* Center Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 dark:bg-slate-950 p-1 rounded-xl border border-transparent dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Monitoring
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('comparison')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'comparison'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              Perbandingan & Standar
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Riwayat & Alarm
              {unackedAlarms.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                  {unackedAlarms.length}
                </span>
              )}
            </button>
          </nav>

          {/* Right Action Buttons (Input Lab + Theme Toggle + Simulasi) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsManualModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white shadow-2xs cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Input Lab</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
              title={isDark ? 'Mode Terang (Light)' : 'Mode Gelap (Dark)'}
              className="p-2 sm:p-1.5 rounded-xl border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowTools((v) => !v)}
              title="Simulasi & Ekspor Data"
              className={`relative p-2 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                showTools || scenario !== 'normal'
                  ? 'bg-sky-50 border-sky-300 text-sky-700 dark:bg-sky-500/15 dark:border-sky-500/40 dark:text-sky-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Simulasi</span>
              {scenario !== 'normal' && (
                <span className="w-2 h-2 rounded-full bg-amber-500 absolute -top-0.5 -right-0.5" />
              )}
            </button>
          </div>
        </div>

        {/* Clean Collapsible Simulation & Export Bar */}
        {showTools && (
          <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/90">
            <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Uji Kondisi IPA:
                </span>
                <select
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value as ScenarioMode)}
                  className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                >
                  <option value="normal">Operasi Normal</option>
                  <option value="heavy_rain">Hujan Deras Hulu (Kekeruhan Tinggi)</option>
                  <option value="low_chlorine">Gangguan Dosing Klorin (&lt; 0.2 mg/L)</option>
                  <option value="filter_clog">Filter Pasir Jenuh (Perlu Backwash)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Jeda Live
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Lanjutkan
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => exportReadingsToCsv(combinedLogs)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Unduh CSV
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6 pb-24 md:pb-8 space-y-4 sm:space-y-5">
        {/* Clean Active Alert Banner */}
        {unackedAlarms.length > 0 && activeTab !== 'history' && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-rose-900 dark:text-rose-200">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 sm:mt-0" />
              <div>
                <span className="font-semibold">
                  {unackedAlarms.length} Peringatan Kualitas Air:{' '}
                </span>
                <span>
                  {unackedAlarms[0].parameter} ({unackedAlarms[0].value}) —{' '}
                  {unackedAlarms[0].recommendation}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/40 hover:bg-rose-100/50 dark:hover:bg-rose-900/40 cursor-pointer shrink-0"
            >
              Lihat Detail
            </button>
          </div>
        )}

        {activeTab === 'overview' && (
          <>
            <ProcessFlowDiagram
              latestByStage={latestByStage}
              selectedStage={selectedStage}
              onSelectStage={setSelectedStage}
            />

            <StageMetricsGrid
              reading={latestByStage[selectedStage]}
              reservoirReading={latestByStage.reservoir}
            />

            <TrendCharts
              selectedStage={selectedStage}
              stageHistory={historyByStage[selectedStage]}
              latestByStage={latestByStage}
              onSelectStage={setSelectedStage}
              isDark={isDark}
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

        {activeTab === 'history' && (
          <HistoryAndAlarmsPanel
            allLogs={combinedLogs}
            alarms={alarms}
            onOpenManualModal={() => setIsManualModalOpen(true)}
            onAcknowledge={handleAcknowledge}
            onAcknowledgeAll={handleAcknowledgeAll}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="hidden md:block border-t border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 py-3.5 px-6 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors">
        Perumda TRS - Monitoring IPA • Kapasitas 50 L/detik • Acuan Baku Mutu Permenkes RI No. 2 Tahun 2023
      </footer>

      {/* Mobile Bottom Navigation Bar (3 Clean Tabs) */}
      <nav
        aria-label="Navigasi Utama"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-3 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] transition-colors"
      >
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'text-sky-700 bg-sky-50 dark:text-sky-300 dark:bg-sky-500/15'
                : 'text-slate-500 dark:text-slate-400 active:text-slate-900 dark:active:text-white'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[11px] font-semibold mt-0.5">Monitoring</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('comparison')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'comparison'
                ? 'text-sky-700 bg-sky-50 dark:text-sky-300 dark:bg-sky-500/15'
                : 'text-slate-500 dark:text-slate-400 active:text-slate-900 dark:active:text-white'
            }`}
          >
            <GitCompare className="w-5 h-5" />
            <span className="text-[11px] font-semibold mt-0.5">Perbandingan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'history'
                ? 'text-sky-700 bg-sky-50 dark:text-sky-300 dark:bg-sky-500/15'
                : 'text-slate-500 dark:text-slate-400 active:text-slate-900 dark:active:text-white'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span className="text-[11px] font-semibold mt-0.5">Riwayat & Alarm</span>
            {unackedAlarms.length > 0 && (
              <span className="absolute top-1 right-5 px-1.5 min-w-[16px] text-center rounded-full text-[9px] font-bold bg-rose-500 text-white">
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
