import React, { useState, useEffect } from 'react';
import { X, ClipboardCheck } from 'lucide-react';
import { StageId, WaterReading } from '../types/water';
import { STAGE_CONFIGS, STAGE_ORDER } from '../data/standards';
import { formatTimeLabel } from '../utils/simulator';

interface ManualInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultStage: StageId;
  latestByStage: Record<StageId, WaterReading>;
  onSubmitReading: (reading: WaterReading) => void;
}

export const ManualInputModal: React.FC<ManualInputModalProps> = ({
  isOpen,
  onClose,
  defaultStage,
  latestByStage,
  onSubmitReading,
}) => {
  const [stage, setStage] = useState<StageId>(defaultStage);
  const [operatorName, setOperatorName] = useState('Shift A - Analis Lab');
  const [turbidity, setTurbidity] = useState('');
  const [ph, setPh] = useState('');
  const [freeChlorine, setFreeChlorine] = useState('');
  const [tds, setTds] = useState('');
  const [conductivity, setConductivity] = useState('');
  const [temperature, setTemperature] = useState('');
  const [flowRate, setFlowRate] = useState('');
  const [reservoirLevel, setReservoirLevel] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStage(defaultStage);
    }
  }, [isOpen, defaultStage]);

  useEffect(() => {
    if (!isOpen) return;
    const current = latestByStage[stage];
    setTurbidity(String(current.turbidity));
    setPh(String(current.ph));
    setFreeChlorine(String(current.freeChlorine));
    setTds(String(current.tds));
    setConductivity(String(current.conductivity));
    setTemperature(String(current.temperature));
    setFlowRate(String(current.flowRate));
    setReservoirLevel(String(current.reservoirLevel));
  }, [stage, isOpen, latestByStage]);

  if (!isOpen) return null;

  const cfg = STAGE_CONFIGS[stage];

  const handleTdsChange = (val: string) => {
    setTds(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      setConductivity(String(Math.round(num * 2.0)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const newReading: WaterReading = {
      id: `manual-${stage}-${now.getTime()}`,
      timestamp: formatTimeLabel(now),
      isoTime: now.toISOString(),
      stage,
      source: 'manual',
      operatorName: operatorName.trim() || 'Operator Shift',
      notes: notes.trim() || 'Pencatatan uji sampel berkala',
      turbidity: parseFloat(turbidity) || 0,
      ph: parseFloat(ph) || 7.0,
      freeChlorine: cfg.hasChlorine ? parseFloat(freeChlorine) || 0 : 0,
      tds: parseFloat(tds) || 0,
      conductivity: parseFloat(conductivity) || 0,
      temperature: parseFloat(temperature) || 27.0,
      flowRate: parseFloat(flowRate) || 50,
      reservoirLevel: parseFloat(reservoirLevel) || 75,
    };
    onSubmitReading(newReading);
    setNotes('');
    onClose();
  };

  const inputBaseClass =
    'w-full font-mono-num rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-sky-500';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 dark:bg-slate-950/75 backdrop-blur-xs sm:p-4">
      <div className="bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-2xl max-w-lg w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="sm:hidden flex justify-center pt-2">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              Input Hasil Uji Lab / Operator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Catat hasil pengukuran sampel manual
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-4 sm:p-6 space-y-3.5 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Tahap Proses IPA
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as StageId)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-sky-500"
                >
                  {STAGE_ORDER.map((st) => (
                    <option key={st} value={st}>
                      {STAGE_CONFIGS[st].name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nama Petugas / Shift
                </label>
                <input
                  type="text"
                  required
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Kekeruhan (NTU)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  required
                  value={turbidity}
                  onChange={(e) => setTurbidity(e.target.value)}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  pH Air
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  max="14"
                  required
                  value={ph}
                  onChange={(e) => setPh(e.target.value)}
                  className={inputBaseClass}
                />
              </div>

              {cfg.hasChlorine && (
                <div>
                  <label className="block text-xs font-medium text-sky-700 dark:text-sky-400 mb-1">
                    Sisa Klor (mg/L)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    required
                    value={freeChlorine}
                    onChange={(e) => setFreeChlorine(e.target.value)}
                    className="w-full font-mono-num rounded-xl bg-sky-50/50 dark:bg-sky-950/40 border border-sky-300 dark:border-sky-500/50 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  TDS (mg/L)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="0"
                  required
                  value={tds}
                  onChange={(e) => handleTdsChange(e.target.value)}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  DHL (µS/cm)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="0"
                  required
                  value={conductivity}
                  onChange={(e) => setConductivity(e.target.value)}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Suhu (°C)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  required
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Debit (L/detik)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0"
                  required
                  value={flowRate}
                  onChange={(e) => setFlowRate(e.target.value)}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Level Bak (%)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0"
                  max="100"
                  required
                  value={reservoirLevel}
                  onChange={(e) => setReservoirLevel(e.target.value)}
                  className={inputBaseClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Dosis PAC 25 ppm, flok baik"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 grid grid-cols-2 sm:flex sm:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 sm:py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 sm:py-2 rounded-xl text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-xs cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              Simpan Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
