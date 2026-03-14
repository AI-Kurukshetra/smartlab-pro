export type TemperatureReading = {
  id: string;
  equipmentId: string;
  location: string;
  celsius: number;
  minCelsius: number;
  maxCelsius: number;
  recordedAt: string;
  inRange: boolean;
};

const seedNow = new Date().toISOString();
const readings: TemperatureReading[] = [
  {
    id: "TEMP-001",
    equipmentId: "FRIDGE-01",
    location: "Main Lab Cold Storage",
    celsius: 4.2,
    minCelsius: 2,
    maxCelsius: 8,
    recordedAt: seedNow,
    inRange: true,
  },
  {
    id: "TEMP-002",
    equipmentId: "FREEZER-01",
    location: "Reagent Freezer A",
    celsius: -18.5,
    minCelsius: -25,
    maxCelsius: -15,
    recordedAt: seedNow,
    inRange: true,
  },
  {
    id: "TEMP-003",
    equipmentId: "INCUBATOR-01",
    location: "Microbiology Incubator",
    celsius: 37.1,
    minCelsius: 35,
    maxCelsius: 38,
    recordedAt: seedNow,
    inRange: true,
  },
];

export function recordTemperature(input: {
  equipmentId: string;
  location: string;
  celsius: number;
  minCelsius: number;
  maxCelsius: number;
  recordedAt?: string;
}): TemperatureReading {
  const reading: TemperatureReading = {
    id: crypto.randomUUID(),
    equipmentId: input.equipmentId,
    location: input.location,
    celsius: input.celsius,
    minCelsius: input.minCelsius,
    maxCelsius: input.maxCelsius,
    recordedAt: input.recordedAt ?? new Date().toISOString(),
    inRange: input.celsius >= input.minCelsius && input.celsius <= input.maxCelsius,
  };

  readings.push(reading);
  return reading;
}

export function listTemperatures(filters?: { equipmentId?: string; inRange?: boolean }): TemperatureReading[] {
  return readings.filter((reading) => {
    if (filters?.equipmentId && reading.equipmentId !== filters.equipmentId) {
      return false;
    }

    if (filters?.inRange !== undefined && reading.inRange !== filters.inRange) {
      return false;
    }

    return true;
  });
}

export function getTemperatureSummary() {
  const total = readings.length;
  const outOfRange = readings.filter((reading) => !reading.inRange).length;

  return {
    totalReadings: total,
    outOfRange,
    complianceRate: total === 0 ? 1 : (total - outOfRange) / total,
    recent: readings.slice(-25).reverse(),
  };
}
