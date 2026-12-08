import { StageConfig, StageId, WaterReading, AlertSeverity } from '../types/water';

export const STAGE_ORDER: StageId[] = ['intake', 'sedimentasi', 'filtrasi', 'reservoir'];

export const STAGE_CONFIGS: Record<StageId, StageConfig> = {
  intake: {
    id: 'intake',
    name: 'Air Baku (Intake)',
    shortName: 'Intake',
    subtitle: 'Sadapan Sungai & Screen',
    description: 'Pemantauan kualitas air sungai sebelum injeksi koagulan PAC/Tawas.',
    hasChlorine: false,
    levelLabel: 'Level Muka Air Intake',
    levelMaxMeter: 5.0,
    thresholds: {
      turbidity: { warnMax: 80, critMax: 150, unit: 'NTU', targetText: '< 80 NTU (Fluktuatif)' },
      ph: { critMin: 6.0, warnMin: 6.3, warnMax: 8.5, critMax: 9.0, targetText: '6.3 – 8.5' },
      tds: { warnMax: 280, critMax: 350, targetText: '< 300 mg/L' },
      temperature: { warnMax: 31, critMax: 33, targetText: '24 – 31 °C' },
      reservoirLevel: { critMin: 25, warnMin: 35, warnMax: 92, targetText: '35% – 90%' },
    },
  },
  sedimentasi: {
    id: 'sedimentasi',
    name: 'Koagulasi & Sedimentasi',
    shortName: 'Sedimentasi',
    subtitle: 'Flokulasi & Tube Settler',
    description: 'Pengendapan flok setelah injeksi koagulan. Target kekeruhan turun > 85%.',
    hasChlorine: false,
    levelLabel: 'Level Bak Clarifier',
    levelMaxMeter: 4.2,
    thresholds: {
      turbidity: { warnMax: 7.0, critMax: 12.0, unit: 'NTU', targetText: '< 7.0 NTU' },
      ph: { critMin: 6.3, warnMin: 6.5, warnMax: 7.8, critMax: 8.3, targetText: '6.5 – 7.8 (Optimum Flok)' },
      tds: { warnMax: 290, critMax: 350, targetText: '< 300 mg/L' },
      temperature: { warnMax: 31, critMax: 33, targetText: '24 – 31 °C' },
      reservoirLevel: { critMin: 40, warnMin: 50, warnMax: 95, targetText: '60% – 95%' },
    },
  },
  filtrasi: {
    id: 'filtrasi',
    name: 'Filtrasi (Sand Filter)',
    shortName: 'Filtrasi',
    subtitle: 'Saringan Pasir Cepat',
    description: 'Penyaringan partikel halus melalui media pasir silika & antrasit.',
    hasChlorine: false,
    levelLabel: 'Level Air Atas Filter',
    levelMaxMeter: 3.5,
    thresholds: {
      turbidity: { warnMax: 1.0, critMax: 1.8, unit: 'NTU', targetText: '< 1.0 NTU' },
      ph: { critMin: 6.5, warnMin: 6.6, warnMax: 8.3, critMax: 8.5, targetText: '6.5 – 8.5' },
      tds: { warnMax: 280, critMax: 300, targetText: '< 300 mg/L' },
      temperature: { warnMax: 30.5, critMax: 32.5, targetText: '24 – 30 °C' },
      reservoirLevel: { critMin: 35, warnMin: 45, warnMax: 90, targetText: '50% – 85%' },
    },
  },
  reservoir: {
    id: 'reservoir',
    name: 'Reservoir & Distribusi',
    shortName: 'Reservoir',
    subtitle: 'Desinfeksi Klor & Air Produksi',
    description: 'Titik akhir air bersih siap distribusi sesuai Permenkes RI No. 2 Tahun 2023.',
    hasChlorine: true,
    levelLabel: 'Level Clearwell Reservoir',
    levelMaxMeter: 4.5,
    thresholds: {
      turbidity: { warnMax: 1.5, critMax: 3.0, unit: 'NTU', targetText: '< 1.5 NTU (Baku Mutu < 3)' },
      ph: { critMin: 6.5, warnMin: 6.7, warnMax: 8.2, critMax: 8.5, targetText: '6.5 – 8.5' },
      freeChlorine: { critMin: 0.2, warnMin: 0.28, warnMax: 0.75, critMax: 1.0, targetText: '0.2 – 0.8 mg/L' },
      tds: { warnMax: 260, critMax: 300, targetText: '< 300 mg/L' },
      temperature: { warnMax: 30.5, critMax: 32, targetText: '24 – 30 °C' },
      reservoirLevel: { critMin: 25, warnMin: 35, warnMax: 94, targetText: '35% – 92%' },
    },
  },
};

export function evaluateTurbidity(stage: StageId, val: number): AlertSeverity {
  const t = STAGE_CONFIGS[stage].thresholds.turbidity;
  if (val >= t.critMax) return 'critical';
  if (val >= t.warnMax) return 'warning';
  return 'normal';
}

export function evaluatePh(stage: StageId, val: number): AlertSeverity {
  const t = STAGE_CONFIGS[stage].thresholds.ph;
  if (val < t.critMin || val > t.critMax) return 'critical';
  if (val < t.warnMin || val > t.warnMax) return 'warning';
  return 'normal';
}

export function evaluateChlorine(stage: StageId, val: number): AlertSeverity {
  const t = STAGE_CONFIGS[stage].thresholds.freeChlorine;
  if (!t) return 'normal';
  if (val < t.critMin || val > t.critMax) return 'critical';
  if (val < t.warnMin || val > t.warnMax) return 'warning';
  return 'normal';
}

export function evaluateTds(stage: StageId, val: number): AlertSeverity {
  const t = STAGE_CONFIGS[stage].thresholds.tds;
  if (val >= t.critMax) return 'critical';
  if (val >= t.warnMax) return 'warning';
  return 'normal';
}

export function evaluateReservoirLevel(stage: StageId, val: number): AlertSeverity {
  const t = STAGE_CONFIGS[stage].thresholds.reservoirLevel;
  if (val < t.critMin) return 'critical';
  if (val < t.warnMin || val > t.warnMax) return 'warning';
  return 'normal';
}

export function evaluateStageOverall(reading: WaterReading): AlertSeverity {
  const checks: AlertSeverity[] = [
    evaluateTurbidity(reading.stage, reading.turbidity),
    evaluatePh(reading.stage, reading.ph),
    evaluateChlorine(reading.stage, reading.freeChlorine),
    evaluateTds(reading.stage, reading.tds),
    evaluateReservoirLevel(reading.stage, reading.reservoirLevel),
  ];
  if (checks.includes('critical')) return 'critical';
  if (checks.includes('warning')) return 'warning';
  return 'normal';
}

export const PERMENKES_STANDARDS = [
  {
    parameter: 'Kekeruhan (Turbidity)',
    unit: 'NTU',
    standard: '< 3.0 NTU',
    targetIpa: '< 1.0 NTU',
    method: 'Nephelometric (Online Turbidimeter)',
    sopAction: 'Optimalkan dosis PAC/Tawas via Jar Test, periksa sludge blanket clarifier, atau lakukan backwash filter.',
  },
  {
    parameter: 'Derajat Keasaman (pH)',
    unit: '-',
    standard: '6.5 – 8.5',
    targetIpa: '6.8 – 7.6',
    method: 'Potentiometric Glass Electrode',
    sopAction: 'Sesuaikan injeksi Soda Ash / Kapur (jika pH turun akibat koagulan asam) dan cek kalibrasi elektroda pH.',
  },
  {
    parameter: 'Sisa Klor Bebas (Free Chlorine)',
    unit: 'mg/L',
    standard: '0.2 – 0.5 mg/L (Distribusi)',
    targetIpa: '0.3 – 0.7 mg/L (Outlet Reservoir)',
    method: 'DPD Colorimetric / Amperometric',
    sopAction: 'Atur stroke dosing pump gas klor / kaporit (NaOCl) dan pastikan waktu kontak di reservoir mencukupi.',
  },
  {
    parameter: 'Zat Padat Terlarut (TDS)',
    unit: 'mg/L',
    standard: '< 300 mg/L',
    targetIpa: '< 250 mg/L',
    method: 'Conductivity Conversion Sensor',
    sopAction: 'Pantau intrusi limbah/salinitas pada intake air baku dan periksa kontribusi dosis bahan kimia.',
  },
  {
    parameter: 'Daya Hantar Listrik (Konduktivitas)',
    unit: 'µS/cm',
    standard: '< 600 µS/cm (Indikatif)',
    targetIpa: '200 – 480 µS/cm',
    method: 'Conductivity Probe (25 °C Comp.)',
    sopAction: 'Korelasikan dengan lonjakan TDS pada air baku untuk deteksi dini pencemaran hulu sungai.',
  },
  {
    parameter: 'Suhu Air',
    unit: '°C',
    standard: 'Suhu Udara ± 3 °C',
    targetIpa: '25.0 – 29.5 °C',
    method: 'PT100 / Thermistor RTD',
    sopAction: 'Pengaruh pada laju reaksi flokulasi dan peluruhan sisa klorin di jaringan pipa.',
  },
];
