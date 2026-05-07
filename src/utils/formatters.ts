const compactNumber = new Intl.NumberFormat("es-ES", {
  maximumFractionDigits: 2
});

const scientificNumber = new Intl.NumberFormat("es-ES", {
  notation: "scientific",
  maximumFractionDigits: 3
});

export function formatAu(value: number): string {
  return `${compactNumber.format(value)} UA`;
}

export function formatKm(value: number): string {
  return `${compactNumber.format(value)} km`;
}

export function formatMass(value: number | null): string {
  return value === null ? "Dato no disponible" : `${scientificNumber.format(value)} kg`;
}

export function formatNullableKm(value: number | null): string {
  return value === null ? "Dato no disponible" : formatKm(value);
}

export function formatNullableDays(value: number | null): string {
  return value === null ? "Dato no disponible" : `${compactNumber.format(value)} días`;
}

export function formatNullableVelocity(value: number | null): string {
  if (value === null) {
    return "Dato no disponible";
  }

  const direction = value < 0 ? " retrógrada" : "";
  return `${compactNumber.format(Math.abs(value))} km/s${direction}`;
}
