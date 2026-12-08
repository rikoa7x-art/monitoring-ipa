export type StageId = 'intake' | 'sedimentasi' | 'filtrasi' | 'reservoir';

export type AlertSeverity = 'normal' | 'warning' | 'critical';

export interface WaterReading {
  id: string;
  timestamp: string; // HH:mm:ss
  isoTime: string;
  stage: StageId;
  source: 'sensor' | 'manual';
  operatorName?: string;
  notes?: string;
  turbidity: number;      // NTU
  ph: number;             // pH
  freeChlorine: number;   // mg/L
  tds: number;            // mg/L
  conductivity: number;   // µS/cm
  temperature: number;    // °C
  flowRate: number;       // L/detik
  reservoirLevel: number; // % (0-100), relevant for reservoir / intake level
}

export interface StageConfig {
  id: StageId;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  hasChlorine: boolean;
  levelLabel: string;
  levelMaxMeter: number;
  thresholds: {
    turbidity: { warnMax: number; critMax: number; unit: string; targetText: string };
    ph: { critMin: number; warnMin: number; warnMax: number; critMax: number; targetText: string };
    freeChlorine?: { critMin: number; warnMin: number; warnMax: number; critMax: number; targetText: string };
    tds: { warnMax: number; critMax: number; targetText: string };
    temperature: { warnMax: number; critMax: number; targetText: string };
    reservoirLevel: { critMin: number; warnMin: number; warnMax: number; targetText: string };
  };
}

export interface AlarmEvent {
  id: string;
  timestamp: string;
  stage: StageId;
  parameter: string;
  value: string;
  thresholdText: string;
  severity: 'warning' | 'critical';
  recommendation: string;
  acknowledged: boolean;
}

export type ScenarioMode = 'normal' | 'heavy_rain' | 'low_chlorine' | 'filter_clog';
