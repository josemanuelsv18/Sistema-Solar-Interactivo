export const AU_IN_KM = 149_597_870.7;
export const SECONDS_PER_DAY = 86_400;
export const EARTH_ORBITAL_PERIOD_DAYS = 365.256;
export const SUN = {
    id: "sun",
    name: "Sol",
    kind: "star",
    massKg: 1.9885e30,
    radiusKm: 696_340,
    averageDistanceAu: 0,
    orbitalPeriodDays: null,
    rotationVelocityKmS: 1.997,
    color: "#ffd166",
    accentColor: "#fff3a3",
    initialOrbitalAngleDeg: 0
};
export const PLANETS = [
    {
        id: "mercury",
        name: "Mercurio",
        kind: "planet",
        massKg: 3.3011e23,
        radiusKm: 2_439.7,
        averageDistanceAu: 0.387098,
        orbitalPeriodDays: 87.969,
        rotationVelocityKmS: 0.003,
        color: "#b7a99a",
        accentColor: "#eee0cf",
        initialOrbitalAngleDeg: 20
    },
    {
        id: "venus",
        name: "Venus",
        kind: "planet",
        massKg: 4.8675e24,
        radiusKm: 6_051.8,
        averageDistanceAu: 0.723332,
        orbitalPeriodDays: 224.701,
        rotationVelocityKmS: -0.0018,
        color: "#d6a553",
        accentColor: "#ffe2a3",
        initialOrbitalAngleDeg: 95
    },
    {
        id: "earth",
        name: "Tierra",
        kind: "planet",
        massKg: 5.97237e24,
        radiusKm: 6_371,
        averageDistanceAu: 1,
        orbitalPeriodDays: 365.256,
        rotationVelocityKmS: 0.4651,
        color: "#3d8bff",
        accentColor: "#8ee6a8",
        initialOrbitalAngleDeg: 170
    },
    {
        id: "mars",
        name: "Marte",
        kind: "planet",
        massKg: 6.4171e23,
        radiusKm: 3_389.5,
        averageDistanceAu: 1.523662,
        orbitalPeriodDays: 686.98,
        rotationVelocityKmS: 0.2403,
        color: "#c85d3a",
        accentColor: "#ffb199",
        initialOrbitalAngleDeg: 245
    },
    {
        id: "jupiter",
        name: "Júpiter",
        kind: "planet",
        massKg: 1.8982e27,
        radiusKm: 69_911,
        averageDistanceAu: 5.203363,
        orbitalPeriodDays: 4_332.589,
        rotationVelocityKmS: 12.29,
        color: "#d9b38c",
        accentColor: "#f7e0c6",
        initialOrbitalAngleDeg: 310
    },
    {
        id: "saturn",
        name: "Saturno",
        kind: "planet",
        massKg: 5.6834e26,
        radiusKm: 58_232,
        averageDistanceAu: 9.53707,
        orbitalPeriodDays: 10_759.22,
        rotationVelocityKmS: 9.54,
        color: "#d8c28a",
        accentColor: "#fff0b8",
        initialOrbitalAngleDeg: 45
    },
    {
        id: "uranus",
        name: "Urano",
        kind: "planet",
        massKg: 8.681e25,
        radiusKm: 25_362,
        averageDistanceAu: 19.191264,
        orbitalPeriodDays: 30_685.4,
        rotationVelocityKmS: -2.57,
        color: "#7bd6d6",
        accentColor: "#c4ffff",
        initialOrbitalAngleDeg: 135
    },
    {
        id: "neptune",
        name: "Neptuno",
        kind: "planet",
        massKg: 1.02413e26,
        radiusKm: 24_622,
        averageDistanceAu: 30.068963,
        orbitalPeriodDays: 60_189,
        rotationVelocityKmS: 2.67,
        color: "#4967ff",
        accentColor: "#9bb6ff",
        initialOrbitalAngleDeg: 225
    }
];
export const CELESTIAL_BODIES = [SUN, ...PLANETS];
//# sourceMappingURL=astronomy.js.map