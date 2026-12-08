import { AlarmEvent, ScenarioMode, StageId, WaterReading } from '../types/water';
import {
  STAGE_CONFIGS,
  STAGE_ORDER,
  evaluateChlorine,
  evaluatePh,
  evaluateReservoirLevel,
  evaluateTds,
  evaluateTurbidity,
} from '../data/standards';

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function round(val: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

function jitter(scale: number): number {
  return (Math.random() - 0.5) * 2 * scale;
}

export function formatTimeLabel(date: Date): string {
  return date.toTimeString().slice(0, 8);
}

const BASELINE: Record<StageId, Omit<WaterReading, 'id' | 'timestamp' | 'isoTime' | 'stage' | 'source'>> = {
  intake: {
    turbidity: 42.5,
    ph: 7.35,
    freeChlorine: 0,
    tds: 168,
    conductivity: 336,
    temperature: 27.4,
    flowRate: 52.4,
    reservoirLevel: 72.0,
  },
  sedimentasi: {
    turbidity: 4.1,
    ph: 7.05,
    freeChlorine: 0,
    tds: 174,
    conductivity: 348,
    temperature: 27.3,
    flowRate: 51.3,
    reservoirLevel: 81.0,
  },
  filtrasi: {
    turbidity: 0.58,
    ph: 7.08,
    freeChlorine: 0,
    tds: 171,
    conductivity: 342,
    temperature: 27.1,
    flowRate: 50.4,
    reservoirLevel: 68.5,
  },
  reservoir: {
    turbidity: 0.44,
    ph: 7.22,
    freeChlorine: 0.48,
    tds: 172,
    conductivity: 345,
    temperature: 26.9,
    flowRate: 49.8,
    reservoirLevel: 76.4,
  },
};

export function generateInitialHistory(points = 20): Record<StageId, WaterReading[]> {
  const now = Date.now();
  const history: Record<StageId, WaterReading[]> = {
    intake: [],
    sedimentasi: [],
    filtrasi: [],
    reservoir: [],
  };

  const prev: Record<StageId, typeof BASELINE.intake> = {
    intake: { ...BASELINE.intake },
    sedimentasi: { ...BASELINE.sedimentasi },
    filtrasi: { ...BASELINE.filtrasi },
    reservoir: { ...BASELINE.reservoir },
  };

  for (let i = points - 1; i >= 0; i--) {
    const dt = new Date(now - i * 3000);
    const ts = formatTimeLabel(dt);
    const iso = dt.toISOString();

    for (const stage of STAGE_ORDER) {
      const p = prev[stage];
      const next = stepValues(stage, p, 'normal');
      prev[stage] = next;
      history[stage].push({
        id: `${stage}-${dt.getTime()}-${i}`,
        timestamp: ts,
        isoTime: iso,
        stage,
        source: 'sensor',
        ...next,
      });
    }
  }

  return history;
}

function stepValues(
  stage: StageId,
  prev: Omit<WaterReading, 'id' | 'timestamp' | 'isoTime' | 'stage' | 'source'>,
  scenario: ScenarioMode
): Omit<WaterReading, 'id' | 'timestamp' | 'isoTime' | 'stage' | 'source'> {
  const base = BASELINE[stage];

  // Scenario target shifts
  let targetTurb = base.turbidity;
  let targetPh = base.ph;
  let targetCl = base.freeChlorine;
  let targetTds = base.tds;
  let targetFlow = base.flowRate;
  let targetLevel = base.reservoirLevel;

  if (scenario === 'heavy_rain') {
    if (stage === 'intake') {
      targetTurb = 175;
      targetPh = 6.35;
      targetTds = 265;
      targetLevel = 89;
    } else if (stage === 'sedimentasi') {
      targetTurb = 11.2;
      targetPh = 6.45;
    } else if (stage === 'filtrasi') {
      targetTurb = 1.45;
    } else if (stage === 'reservoir') {
      targetTurb = 1.35;
    }
  } else if (scenario === 'low_chlorine') {
    if (stage === 'reservoir') {
      targetCl = 0.14;
    }
  } else if (scenario === 'filter_clog') {
    if (stage === 'filtrasi') {
      targetTurb = 2.15;
      targetFlow = 41.5;
      targetLevel = 91;
    } else if (stage === 'reservoir') {
      targetTurb = 1.85;
      targetFlow = 41.0;
      targetLevel = 58;
    }
  }

  const alpha = 0.28; // smooth convergence factor
  const turbScale = stage === 'intake' ? 2.4 : stage === 'sedimentasi' ? 0.25 : 0.04;

  const turbidity = round(
    clamp(prev.turbidity + (targetTurb - prev.turbidity) * alpha + jitter(turbScale), 0.15, 400),
    2
  );
  const ph = round(
    clamp(prev.ph + (targetPh - prev.ph) * alpha + jitter(0.03), 5.5, 9.2),
    2
  );
  const freeChlorine = STAGE_CONFIGS[stage].hasChlorine
    ? round(clamp(prev.freeChlorine + (targetCl - prev.freeChlorine) * 0.32 + jitter(0.02), 0.02, 1.8), 2)
    : 0;
  const tds = Math.round(clamp(prev.tds + (targetTds - prev.tds) * alpha + jitter(2.5), 70, 480));
  const conductivity = Math.round(tds * 2.01 + jitter(4));
  const temperature = round(clamp(prev.temperature + (base.temperature - prev.temperature) * 0.15 + jitter(0.06), 22, 34), 1);
  const flowRate = round(clamp(prev.flowRate + (targetFlow - prev.flowRate) * 0.25 + jitter(0.45), 15, 75), 1);
  const reservoirLevel = round(
    clamp(prev.reservoirLevel + (targetLevel - prev.reservoirLevel) * 0.18 + jitter(0.4), 10, 99),
    1
  );

  return {
    turbidity,
    ph,
    freeChlorine,
    tds,
    conductivity,
    temperature,
    flowRate,
    reservoirLevel,
  };
}

export function generateNextReading(
  stage: StageId,
  prevReading: WaterReading,
  scenario: ScenarioMode,
  now: Date
): WaterReading {
  const nextVals = stepValues(stage, prevReading, scenario);
  return {
    id: `${stage}-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: formatTimeLabel(now),
    isoTime: now.toISOString(),
    stage,
    source: 'sensor',
    ...nextVals,
  };
}

export function detectAlarmsFromReading(reading: WaterReading): AlarmEvent[] {
  const events: AlarmEvent[] = [];
  const cfg = STAGE_CONFIGS[reading.stage];

  const turbSev = evaluateTurbidity(reading.stage, reading.turbidity);
  if (turbSev !== 'normal') {
    events.push({
      id: `alm-turb-${reading.id}`,
      timestamp: reading.timestamp,
      stage: reading.stage,
      parameter: 'Kekeruhan (Turbidity)',
      value: `${reading.turbidity.toFixed(2)} NTU`,
      thresholdText: cfg.thresholds.turbidity.targetText,
      severity: turbSev,
      recommendation:
        reading.stage === 'intake'
          ? 'Lakukan Jar Test cepat & naikkan dosis koagulan PAC sesuai kurva kekeruhan air baku.'
          : reading.stage === 'filtrasi'
          ? 'Periksa headloss filter pasir; segera jadwalkan Backwash unit filter.'
          : 'Evaluasi flokulasi clarifier & pastikan kekeruhan reservoir tetap di bawah 3.0 NTU.',
      acknowledged: false,
    });
  }

  const phSev = evaluatePh(reading.stage, reading.ph);
  if (phSev !== 'normal') {
    events.push({
      id: `alm-ph-${reading.id}`,
      timestamp: reading.timestamp,
      stage: reading.stage,
      parameter: 'pH Air',
      value: reading.ph.toFixed(2),
      thresholdText: cfg.thresholds.ph.targetText,
      severity: phSev,
      recommendation: 'Sesuaikan dosis alkali (Soda Ash / Kapur) & verifikasi kalibrasi sensor pH online.',
      acknowledged: false,
    });
  }

  if (cfg.hasChlorine) {
    const clSev = evaluateChlorine(reading.stage, reading.freeChlorine);
    if (clSev !== 'normal') {
      events.push({
        id: `alm-cl-${reading.id}`,
        timestamp: reading.timestamp,
        stage: reading.stage,
        parameter: 'Sisa Klor Bebas',
        value: `${reading.freeChlorine.toFixed(2)} mg/L`,
        thresholdText: cfg.thresholds.freeChlorine?.targetText ?? '0.2 – 0.8 mg/L',
        severity: clSev,
        recommendation:
          reading.freeChlorine < 0.28
            ? 'Naikkan stroke pompa dosing klorin/NaOCl agar proteksi bakteriologis jaringan distribusi aman (min 0.2 mg/L).'
            : 'Kurangi dosis pompa klorin untuk mencegah bau klor berlebih pada pelanggan.',
        acknowledged: false,
      });
    }
  }

  const tdsSev = evaluateTds(reading.stage, reading.tds);
  if (tdsSev !== 'normal') {
    events.push({
      id: `alm-tds-${reading.id}`,
      timestamp: reading.timestamp,
      stage: reading.stage,
      parameter: 'TDS',
      value: `${reading.tds} mg/L`,
      thresholdText: cfg.thresholds.tds.targetText,
      severity: tdsSev,
      recommendation: 'Periksa konduktivitas sumber air baku terhadap kemungkinan pencemaran terlarut.',
      acknowledged: false,
    });
  }

  const lvlSev = evaluateReservoirLevel(reading.stage, reading.reservoirLevel);
  if (lvlSev !== 'normal') {
    events.push({
      id: `alm-lvl-${reading.id}`,
      timestamp: reading.timestamp,
      stage: reading.stage,
      parameter: cfg.levelLabel,
      value: `${reading.reservoirLevel.toFixed(1)}%`,
      thresholdText: cfg.thresholds.reservoirLevel.targetText,
      severity: lvlSev,
      recommendation:
        reading.reservoirLevel < 35
          ? 'Waspada level rendah! Seimbangkan debit pompa distribusi dengan debit produksi filtrasi.'
          : 'Waspada level tinggi (mendekati overflow)! Atur bukaan valve inlet atau tingkatkan distribusi.',
      acknowledged: false,
    });
  }

  return events;
}

export function exportReadingsToCsv(readings: WaterReading[]): void {
  const headers = [
    'Waktu',
    'ISO_Timestamp',
    'Tahap_IPA',
    'Sumber_Data',
    'Kekeruhan_NTU',
    'pH',
    'Sisa_Klor_mgL',
    'TDS_mgL',
    'Konduktivitas_uScm',
    'Suhu_C',
    'Debit_L_detik',
    'Level_Persen',
    'Petugas',
    'Catatan',
  ];

  const rows = readings.map((r) => [
    r.timestamp,
    r.isoTime,
    STAGE_CONFIGS[r.stage].name,
    r.source === 'manual' ? 'Input Lab/Operator' : 'Sensor Online',
    r.turbidity,
    r.ph,
    STAGE_CONFIGS[r.stage].hasChlorine ? r.freeChlorine : '-',
    r.tds,
    r.conductivity,
    r.temperature,
    r.flowRate,
    r.reservoirLevel,
    r.operatorName ? `"${r.operatorName.replace(/"/g, '""')}"` : '-',
    r.notes ? `"${r.notes.replace(/"/g, '""')}"` : '-',
  ]);

  const csvContent =
    '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `Log_Kualitas_Air_IPA_${dateStr}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
