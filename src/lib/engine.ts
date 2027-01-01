import {
  DriverReroute,
  FaultDiagnosis,
  FaultSymptomKey,
  PartsBagItem,
  SafetyGateEvaluation,
  Station,
  TechDispatch,
} from "./types";

export function nowClock(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export function shortClock(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 5);
}

/**
 * Deterministic XGBoost-style fault classifier.
 * Guarantees reproducible probabilities and feature importances for live demos.
 */
export function runXGBoostClassifier(
  symptomKey: FaultSymptomKey,
  slotId = "Slot 2"
): FaultDiagnosis {
  const diagnosedAt = nowClock();

  switch (symptomKey) {
    case "SMOKE_BURNING_SMELL":
      return {
        modelVersion: "XGB-FaultNet v2.4",
        symptomKey,
        errorCode: "E-THM-911",
        slotId,
        summary: "Critical thermal scorching / HV contactor arcing signature flagged by safety sensors.",
        predictions: [
          { label: "HV Contactor Arcing", probability: 86, severity: "CRITICAL" },
          { label: "Thermal Cell Venting", probability: 11, severity: "CRITICAL" },
          { label: "Cooling Fan Seizure", probability: 3, severity: "MEDIUM" },
        ],
        estimatedDowntimeMin: 95,
        featureImportance: [
          { feature: "Partner Smoke Flag", valueLabel: "TRIGGERED", weight: 100 },
          { feature: "Cabinet IR Temp", valueLabel: "84.6°C spike", weight: 95 },
          { feature: "Arc-Fault Burst", valueLabel: "6.4kHz pulse", weight: 82 },
          { feature: "Line Voltage Sag", valueLabel: "-24.0V drop", weight: 61 },
        ],
        confidence: 86,
        diagnosedAt,
      };
    case "THERMAL_RUNAWAY_SPIKE":
      return {
        modelVersion: "XGB-FaultNet v2.4",
        symptomKey,
        errorCode: "E-THM-704",
        slotId,
        summary: "Rapid temperature ramp (> +6°C/min) exceeding safe partner-interaction envelope.",
        predictions: [
          { label: "Thermal Runaway Precursor", probability: 81, severity: "CRITICAL" },
          { label: "Fan Relay Failure", probability: 14, severity: "HIGH" },
          { label: "Grid Over-Voltage", probability: 5, severity: "MEDIUM" },
        ],
        estimatedDowntimeMin: 80,
        featureImportance: [
          { feature: "Temp Slope (dT/dt)", valueLabel: "+6.8°C / min", weight: 98 },
          { feature: "Peak IR Reading", valueLabel: "76.4°C", weight: 90 },
          { feature: "Current Imbalance", valueLabel: "+4.2A drift", weight: 59 },
          { feature: "Error Code E-THM-704", valueLabel: "Critical trip", weight: 78 },
        ],
        confidence: 81,
        diagnosedAt,
      };
    case "GRID_VOLTAGE_DIP":
      return {
        modelVersion: "XGB-FaultNet v2.4",
        symptomKey,
        errorCode: "E-GRD-112",
        slotId,
        summary: "Sustained AC feeder sag causing charger derating and repeated soft restarts.",
        predictions: [
          { label: "Grid Power Fluctuation", probability: 71, severity: "MEDIUM" },
          { label: "Surge Arrestor Wear", probability: 20, severity: "MEDIUM" },
          { label: "Charger Relay Failure", probability: 9, severity: "LOW" },
        ],
        estimatedDowntimeMin: 28,
        featureImportance: [
          { feature: "Grid THD Ripple", valueLabel: "9.4% high", weight: 91 },
          { feature: "Voltage Drop (ΔV)", valueLabel: "-9.8V sag", weight: 76 },
          { feature: "Temp Spike (ΔT)", valueLabel: "+6.2°C", weight: 38 },
          { feature: "Error Code E-GRD-112", valueLabel: "4 hits / 10m", weight: 64 },
        ],
        confidence: 71,
        diagnosedAt,
      };
    case "BMS_LOCKOUT":
      return {
        modelVersion: "XGB-FaultNet v2.4",
        symptomKey,
        errorCode: "E-BMS-308",
        slotId,
        summary: "CAN-bus handshake timeout preventing pack charge authorization.",
        predictions: [
          { label: "BMS Lockout", probability: 73, severity: "MEDIUM" },
          { label: "Connector Corrosion", probability: 19, severity: "MEDIUM" },
          { label: "Charger Relay Failure", probability: 8, severity: "LOW" },
        ],
        estimatedDowntimeMin: 34,
        featureImportance: [
          { feature: "CAN-Bus NAK Rate", valueLabel: "68% drops", weight: 90 },
          { feature: "Contact Resistance", valueLabel: "1.5 Ω high", weight: 72 },
          { feature: "Voltage Drop (ΔV)", valueLabel: "-5.4V float", weight: 48 },
          { feature: "Temp Spike (ΔT)", valueLabel: "+3.9°C", weight: 25 },
        ],
        confidence: 73,
        diagnosedAt,
      };
    case "CHARGER_RELAY_FAULT":
    default:
      return {
        modelVersion: "XGB-FaultNet v2.4",
        symptomKey: "CHARGER_RELAY_FAULT",
        errorCode: "E-RLY-204",
        slotId,
        summary: "Primary DC charger relay showing intermittent chatter/weld under 18A load ramp.",
        predictions: [
          { label: "Charger Relay Failure", probability: 78, severity: "HIGH" },
          { label: "Grid Power Fluctuation", probability: 15, severity: "MEDIUM" },
          { label: "BMS Lockout", probability: 7, severity: "LOW" },
        ],
        estimatedDowntimeMin: 42,
        featureImportance: [
          { feature: "Voltage Drop (ΔV)", valueLabel: "-14.8V spike", weight: 92 },
          { feature: "Temp Spike (ΔT)", valueLabel: "+19.4°C / 4m", weight: 74 },
          { feature: "Error Code E-RLY-204", valueLabel: "3 hits / 10m", weight: 68 },
          { feature: "Grid THD Ripple", valueLabel: "3.1% nominal", weight: 21 },
        ],
        confidence: 78,
        diagnosedAt,
      };
  }
}

/**
 * Deterministic hard-coded Safety Gate.
 * High-risk faults (smoke, burning smell, thermal spike > 70C) ALWAYS lock out partner DIY checks.
 */
export function evaluateSafetyGate(
  symptomKey: FaultSymptomKey,
  tempC?: number
): SafetyGateEvaluation {
  const evaluatedAt = nowClock();
  const isHighRisk =
    symptomKey === "SMOKE_BURNING_SMELL" ||
    symptomKey === "THERMAL_RUNAWAY_SPIKE" ||
    (tempC !== undefined && tempC >= 70);

  if (isHighRisk) {
    return {
      status: "LOCKED_HIGH_RISK",
      ruleId: "SG-HARD-001",
      title: "HARD SAFETY LOCKOUT — Zero DIY Allowed",
      reason:
        "High-risk thermal/smoke hazard detected. Hard-coded policy SG-HARD-001 permanently disables partner troubleshooting and auto-escalates to an L3 certified technician.",
      diyAllowed: false,
      requiredAction:
        "STOP — Do NOT touch the unit. Trip main MCB & step back 5 meters. Certified technician notified.",
      requiredActionHi:
        "रुकें — मशीन को बिल्कुल न छुएं। मुख्य MCB गिराएं और 5 मीटर पीछे हट जाएं। प्रमाणित टेक्नीशियन को तुरंत सूचित कर दिया गया है।",
      hazardTags: ["SMOKE / HEAT HAZARD", "DIY BLOCKED", "L3 ESCALATION"],
      evaluatedAt,
      autoEscalated: true,
    };
  }

  return {
    status: "APPROVED_LOW_VOLTAGE",
    ruleId: "SG-RULE-102",
    title: "Low-Voltage Visual Checks Approved",
    reason:
      "Cabinet temperature within safe envelope (<70°C), zero smoke/gas delta, arc-fault breaker nominal. Partner zero-contact checks cleared.",
    diyAllowed: true,
    requiredAction: "Guide partner through safe external LED, vent, and MCB position checks.",
    requiredActionHi: "पार्टनर को बाहरी LED लाइट, एयर वेंट और MCB की सुरक्षित जांच करवाएं।",
    hazardTags: ["No Smoke", "No Arc Fault", "Temp < 70°C"],
    evaluatedAt,
    autoEscalated: false,
  };
}

/**
 * Computes Driver Shield rerouting to the nearest healthy hub in the same region.
 */
export function computeDriverReroute(
  source: Station,
  allStations: Station[],
  driversOverride?: number
): DriverReroute {
  const candidates = allStations.filter(
    (s) => s.id !== source.id && s.region === source.region && s.status === "HEALTHY"
  );
  const fallback = allStations.find((s) => s.id !== source.id && s.status === "HEALTHY") ?? source;

  // Prefer BS-THN-019 for BS-THN-042 to match the exact hero demo flow
  let target = candidates.find((s) => s.id === "BS-THN-019");
  if (!target) {
    target =
      candidates.sort((a, b) => {
        const da = Math.hypot(a.mapX - source.mapX, a.mapY - source.mapY);
        const db = Math.hypot(b.mapX - source.mapX, b.mapY - source.mapY);
        return da - db;
      })[0] ?? fallback;
  }

  const pixelDist = Math.hypot(target.mapX - source.mapX, target.mapY - source.mapY);
  const distanceKm = Math.max(1.2, Math.round((pixelDist / 85) * 10) / 10);
  const driversRerouted =
    driversOverride ?? (source.id === "BS-THN-042" ? 6 : Math.max(3, Math.round(source.swapsToday / 28)));

  return {
    active: true,
    targetStationId: target.id,
    targetStationName: target.name,
    driversRerouted,
    avgExtraEtaMin: Math.max(2, Math.round(distanceKm * 1.8)),
    distanceKm,
    incentiveIssued: driversRerouted >= 5 ? "₹15 Priority Swap Credit" : "₹10 Off-Peak Credit",
    activatedAt: nowClock(),
    driverIds: Array.from({ length: driversRerouted }, (_, i) => `DRV-${4100 + i * 317}`),
  };
}

/**
 * Generates Parts-in-Bag checklist tailored precisely to the XGBoost diagnosis.
 */
export function buildPartsBag(symptomKey: FaultSymptomKey): PartsBagItem[] {
  switch (symptomKey) {
    case "SMOKE_BURNING_SMELL":
    case "THERMAL_RUNAWAY_SPIKE":
      return [
        { id: "pb-hv1", name: "60A HV Contactor Kit", sku: "BS-CTR-60", qty: 1, packed: true, critical: true },
        { id: "pb-hv2", name: "Class-D Fire Extinguisher", sku: "SAFE-CLD", qty: 1, packed: true, critical: true },
        { id: "pb-hv3", name: "Thermal Imaging Camera", sku: "TOOL-FLR", qty: 1, packed: true, critical: true },
        { id: "pb-hv4", name: "Insulated HV Gloves (1kV)", sku: "PPE-GLV1K", qty: 1, packed: true, critical: true },
      ];
    case "GRID_VOLTAGE_DIP":
      return [
        { id: "pb-gr1", name: "Type-2 Surge Arrestor", sku: "BS-SPD-T2", qty: 1, packed: true, critical: true },
        { id: "pb-gr2", name: "Input Line Fuse (32A)", sku: "BS-FUS-32", qty: 2, packed: true, critical: true },
        { id: "pb-gr3", name: "Multimeter", sku: "TOOL-FLK", qty: 1, packed: true, critical: false },
      ];
    case "BMS_LOCKOUT":
      return [
        { id: "pb-bm1", name: "CAN-Bus Harness v3", sku: "BS-CAN-V3", qty: 1, packed: true, critical: true },
        { id: "pb-bm2", name: "OBD Diagnostics Dongle", sku: "TOOL-CAN", qty: 1, packed: true, critical: true },
        { id: "pb-bm3", name: "Contact Cleaner Spray", sku: "CONS-CC1", qty: 1, packed: true, critical: false },
      ];
    case "CHARGER_RELAY_FAULT":
    default:
      return [
        { id: "pb-rl1", name: "40A Relay Module", sku: "BS-RLY-40A", qty: 1, packed: true, critical: true },
        { id: "pb-rl2", name: "Multimeter", sku: "TOOL-FLK", qty: 1, packed: true, critical: true },
        { id: "pb-rl3", name: "Thermal Pad", sku: "BS-THP-04", qty: 2, packed: true, critical: true },
      ];
  }
}

export function buildTechDispatch(source: Station, symptomKey: FaultSymptomKey): TechDispatch {
  const isHV = symptomKey === "SMOKE_BURNING_SMELL" || symptomKey === "THERMAL_RUNAWAY_SPIKE";
  const offsetX = source.mapX > 600 ? -65 : 58;
  const offsetY = source.mapY > 340 ? -62 : 68;

  return {
    techId: isHV ? "TECH-HV-07" : source.region === "DELHI_NCR" ? "TECH-NCR-11" : "TECH-EL-09",
    techName: isHV
      ? "Arjun Deshmukh"
      : source.region === "DELHI_NCR"
      ? "Karan Malhotra"
      : "Siddharth Naik",
    certification: isHV ? "L3 High-Voltage & Thermal" : "L2 Power & Charger Relay",
    phone: isHV ? "+91 98200 55412" : "+91 98203 77621",
    distanceKm: isHV ? 2.8 : 3.4,
    etaMin: isHV ? 12 : 16,
    status: "EN_ROUTE",
    dispatchedAt: nowClock(),
    partsBag: buildPartsBag(symptomKey),
    mapX: Math.max(80, Math.min(920, source.mapX + offsetX)),
    mapY: Math.max(70, Math.min(490, source.mapY + offsetY)),
    lat: source.lat + (isHV ? -0.014 : 0.012),
    lng: source.lng + (source.lng > 73 ? -0.016 : 0.015),
  };
}
