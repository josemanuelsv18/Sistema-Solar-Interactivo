const compactNumber = new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: 2
});
const scientificNumber = new Intl.NumberFormat("es-ES", {
    notation: "scientific",
    maximumFractionDigits: 3
});
export function formatAu(value) {
    return `${compactNumber.format(value)} UA`;
}
export function formatKm(value) {
    return `${compactNumber.format(value)} km`;
}
export function formatMass(value) {
    return value === null ? "Dato no disponible" : `${scientificNumber.format(value)} kg`;
}
export function formatNullableKm(value) {
    return value === null ? "Dato no disponible" : formatKm(value);
}
export function formatNullableDays(value) {
    return value === null ? "Dato no disponible" : `${compactNumber.format(value)} días`;
}
export function formatNullableVelocity(value) {
    if (value === null) {
        return "Dato no disponible";
    }
    const direction = value < 0 ? " retrógrada" : "";
    return `${compactNumber.format(Math.abs(value))} km/s${direction}`;
}
//# sourceMappingURL=formatters.js.map