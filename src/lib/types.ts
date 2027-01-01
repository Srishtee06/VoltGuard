export type StationStatus =
  | "HEALTHY"
  | "FAULTED"
  | "SAFETY_LOCK"
  | "TECH_EN_ROUTE"
  | "VERIFYING"
  | "RESOLVED";

export type RegionCluster = "MUMBAI_THANE" | "DELHI_NCR";

export type RecoveryStage =
  | "REPORT"
  | "DIAGNOSE"
  | "SAFETY_GATE"
  | "TECH_FIX"
  | "PROOF_OF_CHARGE"
  | "CLOSED";

export type FaultSymptomKey =
  | "CHARGER_RELAY_FAULT"
  | "GRID_VOLTAGE_DIP"
  | "BMS_LOCKOUT"
  | "SMOKE_BURNING_SMELL"
  | "THERMAL_RUNAWAY_SPIKE";

export interface DiagnosisPrediction {
  label: string;
  probability: number; // 0..100
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

export interface FeatureImportance {
  feature: string;
  valueLabel: string;
  weight: number; // 0..100 relative importance bar
}

export interface FaultDiagnosis {
  modelVersion: string;
  symptomKey: FaultSymptomKey;
  errorCode: string;
  slotId: string;
  summary: string;
  predictions: DiagnosisPrediction[];
  estimatedDowntimeMin: number;
  featureImportance: FeatureImportance[];
  confidence: number;
  diagnosedAt: string;
}

export interface SafetyGateEvaluation {
  status: "APPROVED_LOW_VOLTAGE" | "LOCKED_HIGH_RISK" | "NOT_REQUIRED";
  ruleId: string;
  title: string;
  reason: string;
  diyAllowed: boolean;
  requiredAction: string;
  requiredActionHi: string;
  hazardTags: string[];
  evaluatedAt: string;
  autoEscalated: boolean;
}

export interface DriverReroute {
  active: boolean;
  targetStationId: string;
  targetStationName: string;
  driversRerouted: number;
  avgExtraEtaMin: number;
  distanceKm: number;
  incentiveIssued: string;
  activatedAt: string;
  driverIds: string[];
}

export interface PartsBagItem {
  id: string;
  name: string;
  sku: string;
  qty: number;
  packed: boolean;
  critical: boolean;
}

export interface TechDispatch {
  techId: string;
  techName: string;
  certification: string;
  phone: string;
  distanceKm: number;
  etaMin: number;
  status: "ASSIGNED" | "EN_ROUTE" | "ON_SITE" | "REPAIRING" | "COMPLETED";
  dispatchedAt: string;
  partsBag: PartsBagItem[];
  // Map coordinates in region local space
  mapX: number;
  mapY: number;
  lat: number;
  lng: number;
}

export interface TelemetryPoint {
  time: string;
  voltage: number; // Target steady ~54V (53.2 - 54.8)
  current: number; // Target steady ~18A (16.8 - 19.2)
  tempC: number; // Target < 42C
  soc: number; // %
}

export interface ProofOfChargeState {
  locked: boolean;
  targetVoltage: number;
  targetCurrent: number;
  currentVoltage: number;
  currentCurrent: number;
  currentTempC: number;
  stabilityTicks: number; // Needs >= 3 steady ticks to unlock
  requiredTicks: number;
  simulating: boolean;
  verifiedAt?: string;
  reason: string;
}

export interface PartnerCheckStep {
  id: string;
  stepNumber: number;
  titleEn: string;
  titleHi: string;
  instructionEn: string;
  instructionHi: string;
  voiceEn: string;
  voiceHi: string;
  expectedLedState: string;
  safetyNoteEn: string;
  safetyNoteHi: string;
  status: "PENDING" | "PASSED" | "FAILED" | "SKIPPED_LOCKED";
  photoAttached?: boolean;
  ledSample?: "GREEN_SOLID" | "AMBER_BLINK" | "RED_FAULT" | "OFF";
}

export interface AgentTraceEvent {
  id: string;
  timestamp: string;
  actor: "XGBOOST_AGENT" | "SAFETY_GATE" | "PARTNER_APP" | "DRIVER_SHIELD" | "DISPATCH_BOT" | "TELEMETRY_LOCK";
  title: string;
  detail: string;
  level: "info" | "warn" | "critical" | "success";
  ruleTag?: string;
}

export interface Station {
  id: string;
  name: string;
  shortName: string;
  region: RegionCluster;
  hubArea: string;
  city: string;
  address: string;
  partnerName: string;
  partnerPhone: string;
  slotsTotal: number;
  slotsActive: number;
  swapsToday: number;
  uptimePct: number;
  status: StationStatus;
  stage: RecoveryStage;
  progressLabel: string;
  slaEtaMin: number;
  slaLabel: string;
  lastHeartbeat: string;
  // Normalized map coordinates in 0..1000 x 0..560 SVG viewBox per region
  mapX: number;
  mapY: number;
  // Real WGS84 coordinates for Leaflet street map
  lat: number;
  lng: number;
  diagnosis: FaultDiagnosis | null;
  safetyGate: SafetyGateEvaluation | null;
  driverReroute: DriverReroute | null;
  dispatch: TechDispatch | null;
  telemetry: TelemetryPoint[];
  proofOfCharge: ProofOfChargeState;
  partnerSteps: PartnerCheckStep[];
  activePartnerStepIndex: number;
  agentTrace: AgentTraceEvent[];
}

export interface TimelineEvent {
  id: string;
  time: string;
  stationId: string;
  label: string;
  severity: "info" | "warn" | "critical" | "success";
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  stationId: string;
  category: "SAFETY_GATE" | "DIAGNOSIS" | "REROUTE" | "DISPATCH" | "CLOSURE_LOCK" | "PARTNER_CHECK";
  ruleId: string;
  decision: string;
  outcome: "ALLOWED" | "BLOCKED" | "ESCALATED" | "VERIFIED" | "FAILED";
}
