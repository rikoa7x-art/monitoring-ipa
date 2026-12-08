import React, { useState, useEffect } from 'react';
import { X, ClipboardCheck, FlaskConical } from 'lucide-react';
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
      flowRate: parseFloat(flowRate) || 250,
      reservoirLevel: parseFloat(reservoirLevel) || 75,
    };
    onSubmitReading(newReading);
    setNotes('');
    onClose();
  };

  // text-base on mobile prevents iOS/Android browser auto-zoom when focusing inputs
  const inputBaseClass =
    'w-full font-mono-num rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-100 focus:outline-none focus:border-cyan-400';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-sm sm:p-4">
      <div className="bg-slate-900 border-t sm:border border-slate-700 rounded-t-2xl sm:rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2 bg-slate-950/60">
          <div className="w-10 h-1 rounded-full bg-slate-700" />
        </div>

        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-cyan-500/15 text-cyan-400 shrink-0">
              <FlaskConical className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
                Input Hasil Uji Lab / Operator
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Memperbarui status unit proses & tersimpan di riwayat
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 active:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-4 sm:p-6 space-y-3.5 sm:space-y-4 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Titik Sampel Tahap IPA
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as StageId)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
                >
                  {STAGE_ORDER.map((st) => (
                    <option key={st} value={st}>
                      {STAGE_CONFIGS[st].name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Petugas / Shift Operator
                </label>
                <input
                  type="text"
                  required
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  placeholder="Nama Analis / Shift"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Kekeruhan (NTU)</label>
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
                <label className="block text-xs text-slate-400 mb-1">pH Air</label>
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
                  <label className="block text-xs text-cyan-300 mb-1">Sisa Klor (mg/L)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    required
                    value={freeChlorine}
                    onChange={(e) => setFreeChlorine(e.target.value)}
                    className="w-full font-mono-num rounded-xl bg-slate-950 border border-cyan-500/50 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-400 mb-1">TDS (mg/L)</label>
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
                <label className="block text-xs text-slate-400 mb-1">DHL (µS/cm)</label>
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
                <label className="block text-xs text-slate-400 mb-1">Suhu Air (°C)</label>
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
                <label className="block text-xs text-slate-400 mb-1">Debit (L/detik)</label>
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
                <label className="block text-xs text-slate-400 mb-1">Level Bak (%)</label>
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
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Catatan Operasional / Dosis Kimia (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Dosis PAC 25 ppm, Jar test flok baik"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 sm:py-2 text-base sm:text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="px-4 sm:px-6 py-3 sm:py-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-800 bg-slate-950/80 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 sm:py-2 rounded-xl text-sm font-medium text-slate-300 bg-slate-900 sm:bg-transparent border border-slate-800 sm:border-transparent active:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-2 rounded-xl text-sm font-semibold bg-cyan-500 active:bg-cyan-400 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 cursor-pointer transition-colors"
            >
              <ClipboardCheck className="w-4 h-4" />
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
