export function createLogScale(config) {
    validateLogScaleConfig(config);
    const logMin = Math.log10(config.domainMin);
    const logMax = Math.log10(config.domainMax);
    const logSpan = logMax - logMin;
    const rangeSpan = config.rangeMax - config.rangeMin;
    return (value) => {
        if (!Number.isFinite(value) || value <= 0) {
            throw new RangeError(`La escala logarítmica requiere valores positivos. Valor recibido: ${value}`);
        }
        const normalized = (Math.log10(value) - logMin) / logSpan;
        const clamped = Math.min(1, Math.max(0, normalized));
        return config.rangeMin + clamped * rangeSpan;
    };
}
function validateLogScaleConfig(config) {
    if (config.domainMin <= 0 || config.domainMax <= 0) {
        throw new RangeError("El dominio logarítmico debe ser positivo.");
    }
    if (config.domainMax <= config.domainMin) {
        throw new RangeError("domainMax debe ser mayor que domainMin.");
    }
    if (config.rangeMax <= config.rangeMin) {
        throw new RangeError("rangeMax debe ser mayor que rangeMin.");
    }
}
//# sourceMappingURL=scales.js.map