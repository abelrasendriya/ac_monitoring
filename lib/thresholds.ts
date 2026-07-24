import type { SensorMetric, Severity, SensorReading } from "@/types/sensor";

/**
 * Healthy / warning / critical ranges per metric.
 *
 * Bounds are mirrored in the ESP32 firmware; keep both in sync when
 * adjusting. Order of fields in `range` is [warn, critical].
 *
 *   warning  ≤ value < critical          → "warning"
 *   critical ≤ value ≤ criticalUpper     → "critical"
 *   value < warningLower                 → "warning"
 *   etc.
 */

interface ThresholdBand {
  /** Below this is "warning" / "critical". */
  warningLower?: number;
  warningUpper?: number;
  /** Outside this is "critical". */
  criticalLower?: number;
  criticalUpper?: number;
}

export const THRESHOLDS: Record<SensorMetric, ThresholdBand> = {
  // Indoor room temperature — typical comfort range is 20-26 °C.
  indoor_temp: {
    warningLower: 18,
    warningUpper: 27,
    criticalLower: 16,
    criticalUpper: 30,
  },
  // Outdoor can be wider.
  outdoor_temp: {
    warningLower: 10,
    warningUpper: 40,
    criticalLower: 5,
    criticalUpper: 45,
  },
  // Supply (evaporator) temperature.
  supply_temp: {
    warningLower: 10,
    warningUpper: 25,
    criticalLower: 5,
    criticalUpper: 30,
  },
  // Setpoint — no thresholds by default.
  setpoint: {},
  // Humidity comfort: 40-60%.
  humidity: {
    warningLower: 35,
    warningUpper: 65,
    criticalLower: 25,
    criticalUpper: 75,
  },
  // Mains voltage nominal 220V; allow ±10V.
  voltage: {
    warningLower: 210,
    warningUpper: 230,
    criticalLower: 200,
    criticalUpper: 240,
  },
  // Current trip thresholds for a typical 16A AC.
  current: {
    warningUpper: 12,
    criticalUpper: 14,
  },
  // Power warning for sustained draw.
  power: {
    warningUpper: 2500,
    criticalUpper: 3000,
  },
  // Power factor — no thresholds by default.
  power_factor: {},
  // Energy has no upper trip — it's cumulative.
  energy: {},
};

/**
 * Classify a single metric value into a severity.
 * Returns "healthy" when no rule fires.
 */
export function classifyMetric(
  metric: SensorMetric,
  value: number | undefined | null,
): Severity {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return "healthy";
  }
  const band = THRESHOLDS[metric];

  // Defensive: if no thresholds defined for this metric, treat as healthy.
  if (!band) return "healthy";

  // Critical — strictly outside the bigger envelope.
  if (band.criticalLower !== undefined && value < band.criticalLower)
    return "critical";
  if (band.criticalUpper !== undefined && value > band.criticalUpper)
    return "critical";

  // Warning — between healthy and critical.
  if (band.warningLower !== undefined && value < band.warningLower)
    return "warning";
  if (band.warningUpper !== undefined && value > band.warningUpper)
    return "warning";

  return "healthy";
}

interface FuzzyProfile {
  ideal: number;
  healthyRadius: number;
  warningRadius: number;
  criticalRadius: number;
  weight: number;
}

const FUZZY_PROFILES: Record<
  Exclude<SensorMetric, "setpoint" | "power_factor" | "energy">,
  FuzzyProfile
> = {
  indoor_temp: {
    ideal: 24,
    healthyRadius: 3,
    warningRadius: 6,
    criticalRadius: 8,
    weight: 0.22,
  },
  outdoor_temp: {
    ideal: 28,
    healthyRadius: 5,
    warningRadius: 8,
    criticalRadius: 11,
    weight: 0.08,
  },
  supply_temp: {
    ideal: 18,
    healthyRadius: 5,
    warningRadius: 8,
    criticalRadius: 10,
    weight: 0.14,
  },
  humidity: {
    ideal: 50,
    healthyRadius: 10,
    warningRadius: 15,
    criticalRadius: 20,
    weight: 0.12,
  },
  voltage: {
    ideal: 220,
    healthyRadius: 8,
    warningRadius: 12,
    criticalRadius: 15,
    weight: 0.16,
  },
  current: {
    ideal: 6,
    healthyRadius: 3,
    warningRadius: 5,
    criticalRadius: 7,
    weight: 0.12,
  },
  power: {
    ideal: 900,
    healthyRadius: 250,
    warningRadius: 450,
    criticalRadius: 700,
    weight: 0.16,
  },
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function healthyMembership(value: number, profile: FuzzyProfile): number {
  const distance = Math.abs(value - profile.ideal);
  if (distance >= profile.healthyRadius) return 0;
  return clamp01(1 - distance / profile.healthyRadius);
}

function warningMembership(value: number, profile: FuzzyProfile): number {
  const distance = Math.abs(value - profile.ideal);
  if (distance <= profile.healthyRadius) return 0;
  if (distance >= profile.warningRadius) return 0;
  return clamp01(
    (distance - profile.healthyRadius) /
      Math.max(1, profile.warningRadius - profile.healthyRadius),
  );
}

function criticalMembership(value: number, profile: FuzzyProfile): number {
  const distance = Math.abs(value - profile.ideal);
  if (distance <= profile.warningRadius) return 0;
  if (distance >= profile.criticalRadius) return 1;
  return clamp01(
    (distance - profile.warningRadius) /
      Math.max(1, profile.criticalRadius - profile.warningRadius),
  );
}

function computeFuzzyMetricDegrees(
  metric: Exclude<SensorMetric, "setpoint" | "power_factor" | "energy">,
  value: number,
) {
  const profile = FUZZY_PROFILES[metric];
  return {
    healthy: healthyMembership(value, profile),
    warning: warningMembership(value, profile),
    critical: criticalMembership(value, profile),
  };
}

export function deriveFuzzyHealthStatus(
  reading: Partial<SensorReading> | null,
): Severity {
  if (!reading) return "critical";

  const metrics: Array<{
    metric: Exclude<SensorMetric, "setpoint" | "power_factor" | "energy">;
    value: number | undefined | null;
  }> = [
    { metric: "indoor_temp", value: reading.indoor_temp },
    { metric: "outdoor_temp", value: reading.outdoor_temp },
    { metric: "supply_temp", value: reading.supply_temp },
    { metric: "humidity", value: reading.humidity },
    { metric: "voltage", value: reading.voltage },
    { metric: "current", value: reading.current },
    { metric: "power", value: reading.power },
  ];

  let healthyWeight = 0;
  let warningWeight = 0;
  let criticalWeight = 0;
  let totalWeight = 0;

  for (const { metric, value } of metrics) {
    if (value === undefined || value === null || Number.isNaN(value)) {
      continue;
    }

    const profile = FUZZY_PROFILES[metric];
    const degrees = computeFuzzyMetricDegrees(metric, value);

    healthyWeight += profile.weight * degrees.healthy;
    warningWeight += profile.weight * degrees.warning;
    criticalWeight += profile.weight * degrees.critical;
    totalWeight += profile.weight;
  }

  if (totalWeight === 0) return "critical";

  const healthyScore = healthyWeight / totalWeight;
  const warningScore = warningWeight / totalWeight;
  const criticalScore = criticalWeight / totalWeight;

  if (criticalScore >= 0.25 || healthyScore < 0.55) return "critical";
  if (warningScore >= 0.35 || healthyScore < 0.78) return "warning";
  return "healthy";
}
