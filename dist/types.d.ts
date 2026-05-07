export type CelestialBodyKind = "star" | "planet";
export interface CelestialBody {
    id: string;
    name: string;
    kind: CelestialBodyKind;
    massKg: number | null;
    radiusKm: number | null;
    averageDistanceAu: number;
    orbitalPeriodDays: number | null;
    rotationVelocityKmS: number | null;
    color: string;
    accentColor: string;
    initialOrbitalAngleDeg: number;
}
export interface BodyPosition {
    body: CelestialBody;
    xAu: number;
    yAu: number;
    angleRad: number;
    distanceFromSunAu: number;
}
export interface DistanceResult {
    from: CelestialBody;
    to: CelestialBody;
    distanceAu: number;
    distanceKm: number;
}
export interface SimulationState {
    elapsedDays: number;
    isPaused: boolean;
    timeScaleDaysPerSecond: number;
}
