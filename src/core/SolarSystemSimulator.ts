import { AU_IN_KM, EARTH_ORBITAL_PERIOD_DAYS, SECONDS_PER_DAY } from "../constants/astronomy.js";
import type { BodyPosition, CelestialBody, DistanceResult, SimulationState } from "../types.js";
import { createLogScale } from "../utils/scales.js";

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

interface SimulatorOptions {
  canvas: HTMLCanvasElement;
  bodies: readonly CelestialBody[];
  initialTimeScaleDaysPerSecond?: number;
  onFrame?: (positions: readonly BodyPosition[], state: SimulationState) => void;
  onError?: (message: string) => void;
}

export class SolarSystemSimulator {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly bodies: readonly CelestialBody[];
  private readonly onFrame: ((positions: readonly BodyPosition[], state: SimulationState) => void) | undefined;
  private readonly onError: ((message: string) => void) | undefined;
  private readonly stars: readonly Star[];
  private readonly resizeObserver: ResizeObserver;

  private animationFrameId = 0;
  private elapsedDays = 0;
  private isPaused = false;
  private lastTimestamp = 0;
  private timeScaleDaysPerSecond: number;
  private width = 0;
  private height = 0;
  private hoveredBodyId: string | null = null;
  private positions: readonly BodyPosition[] = [];

  constructor(options: SimulatorOptions) {
    const context = options.canvas.getContext("2d");
    if (!context) {
      throw new Error("No se pudo inicializar el contexto 2D del canvas.");
    }

    this.canvas = options.canvas;
    this.context = context;
    this.bodies = options.bodies;
    this.timeScaleDaysPerSecond = options.initialTimeScaleDaysPerSecond ?? 120;
    this.onFrame = options.onFrame;
    this.onError = options.onError;
    this.stars = this.createStars(260);
    this.resizeObserver = new ResizeObserver(() => this.resize());

    this.resizeObserver.observe(this.canvas);
    this.canvas.addEventListener("pointermove", this.handlePointerMove);
    this.canvas.addEventListener("pointerleave", this.handlePointerLeave);
    this.resize();
  }

  start(): void {
    this.lastTimestamp = performance.now();
    this.animationFrameId = window.requestAnimationFrame(this.animate);
  }

  destroy(): void {
    window.cancelAnimationFrame(this.animationFrameId);
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("pointerleave", this.handlePointerLeave);
  }

  setTimeScale(daysPerSecond: number): void {
    if (!Number.isFinite(daysPerSecond) || daysPerSecond < 0) {
      this.reportError("La velocidad del tiempo debe ser un número positivo.");
      return;
    }

    this.timeScaleDaysPerSecond = daysPerSecond;
  }

  setPaused(isPaused: boolean): void {
    this.isPaused = isPaused;
  }

  getState(): SimulationState {
    return {
      elapsedDays: this.elapsedDays,
      isPaused: this.isPaused,
      timeScaleDaysPerSecond: this.timeScaleDaysPerSecond
    };
  }

  getBodies(): readonly CelestialBody[] {
    return this.bodies;
  }

  getDistanceBetween(fromId: string, toId: string): DistanceResult {
    const from = this.findPosition(fromId);
    const to = this.findPosition(toId);
    const deltaXAu = from.xAu - to.xAu;
    const deltaYAu = from.yAu - to.yAu;
    const distanceAu = Math.hypot(deltaXAu, deltaYAu);

    return {
      from: from.body,
      to: to.body,
      distanceAu,
      distanceKm: distanceAu * AU_IN_KM
    };
  }

  private readonly animate = (timestamp: number): void => {
    const deltaSeconds = Math.min(0.08, (timestamp - this.lastTimestamp) / 1000);
    this.lastTimestamp = timestamp;

    if (!this.isPaused) {
      this.elapsedDays += deltaSeconds * this.timeScaleDaysPerSecond;
    }

    this.positions = this.calculatePositions();
    this.draw();
    this.onFrame?.(this.positions, this.getState());
    this.animationFrameId = window.requestAnimationFrame(this.animate);
  };

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    this.width = Math.max(320, rect.width);
    this.height = Math.max(320, rect.height);
    this.canvas.width = Math.floor(this.width * pixelRatio);
    this.canvas.height = Math.floor(this.height * pixelRatio);
    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    this.positions = this.calculatePositions();
    this.draw();
  }

  private calculatePositions(): readonly BodyPosition[] {
    return this.bodies.map((body) => {
      if (body.kind === "star") {
        return {
          body,
          xAu: 0,
          yAu: 0,
          angleRad: 0,
          distanceFromSunAu: 0
        };
      }

      const orbitalPeriodDays = this.resolveOrbitalPeriodDays(body);

      /*
       * Modelo orbital:
       * theta(t) = theta0 + 2pi * (dias_transcurridos / periodo_orbital)
       *
       * Este prototipo usa órbitas circulares sobre la distancia media al Sol
       * (semieje mayor aproximado). Es una simplificación visual: en una
       * simulación física completa usaríamos excentricidad, anomalía media y
       * solución de Kepler para ubicar el planeta sobre una elipse.
       */
      const initialAngle = this.degreesToRadians(body.initialOrbitalAngleDeg);
      const angleRad = initialAngle + (this.elapsedDays / orbitalPeriodDays) * Math.PI * 2;

      return {
        body,
        xAu: Math.cos(angleRad) * body.averageDistanceAu,
        yAu: Math.sin(angleRad) * body.averageDistanceAu,
        angleRad,
        distanceFromSunAu: body.averageDistanceAu
      };
    });
  }

  private resolveOrbitalPeriodDays(body: CelestialBody): number {
    if (body.orbitalPeriodDays !== null && body.orbitalPeriodDays > 0) {
      return body.orbitalPeriodDays;
    }

    if (body.averageDistanceAu > 0) {
      /*
       * Tercera Ley de Kepler para cuerpos que orbitan el mismo foco:
       * T^2 proporcional a a^3, por lo tanto T = T_tierra * sqrt(a^3).
       * La usamos solo como respaldo si falta un periodo en el dataset.
       */
      return EARTH_ORBITAL_PERIOD_DAYS * Math.sqrt(body.averageDistanceAu ** 3);
    }

    throw new Error(`No hay periodo orbital disponible para ${body.name}.`);
  }

  private draw(): void {
    const context = this.context;
    context.clearRect(0, 0, this.width, this.height);
    this.drawBackground();
    this.drawOrbits();
    this.drawBodies();
  }

  private drawBackground(): void {
    const context = this.context;
    const gradient = context.createRadialGradient(
      this.width * 0.48,
      this.height * 0.45,
      0,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.75
    );
    gradient.addColorStop(0, "#15110b");
    gradient.addColorStop(0.48, "#070807");
    gradient.addColorStop(1, "#020202");

    context.fillStyle = gradient;
    context.fillRect(0, 0, this.width, this.height);

    for (const star of this.stars) {
      context.beginPath();
      context.fillStyle = `rgba(255, 246, 214, ${star.alpha})`;
      context.arc(star.x * this.width, star.y * this.height, star.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  private drawOrbits(): void {
    const context = this.context;
    const center = this.getCenter();

    for (const body of this.bodies) {
      if (body.kind !== "planet") {
        continue;
      }

      const radius = this.getOrbitRadiusPixels(body.averageDistanceAu);
      context.beginPath();
      context.strokeStyle = "rgba(255, 255, 255, 0.13)";
      context.lineWidth = 1;
      context.arc(center.x, center.y, radius, 0, Math.PI * 2);
      context.stroke();
    }
  }

  private drawBodies(): void {
    const context = this.context;
    const center = this.getCenter();

    for (const position of this.positions) {
      const body = position.body;
      const radius = this.getBodyRadiusPixels(body);
      const screenPosition = body.kind === "star"
        ? center
        : {
            x: center.x + Math.cos(position.angleRad) * this.getOrbitRadiusPixels(position.distanceFromSunAu),
            y: center.y + Math.sin(position.angleRad) * this.getOrbitRadiusPixels(position.distanceFromSunAu)
          };

      this.drawBody(position, screenPosition.x, screenPosition.y, radius);
    }
  }

  private drawBody(position: BodyPosition, x: number, y: number, radius: number): void {
    const body = position.body;
    const context = this.context;

    if (body.kind === "star") {
      this.drawSun(x, y, radius);
      return;
    }

    const glowRadius = radius * 2.4;
    const glow = context.createRadialGradient(x, y, radius * 0.2, x, y, glowRadius);
    glow.addColorStop(0, `${body.accentColor}cc`);
    glow.addColorStop(1, "rgba(255,255,255,0)");

    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, glowRadius, 0, Math.PI * 2);
    context.fill();

    const sphere = context.createRadialGradient(x - radius * 0.35, y - radius * 0.35, radius * 0.2, x, y, radius);
    sphere.addColorStop(0, body.accentColor);
    sphere.addColorStop(0.52, body.color);
    sphere.addColorStop(1, "#151515");

    context.fillStyle = sphere;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();

    if (body.id === "saturn") {
      this.drawSaturnRings(x, y, radius);
    }

    this.drawRotationMarker(body, x, y, radius);

    if (this.hoveredBodyId === body.id) {
      this.drawLabel(body.name, x, y, radius);
    }
  }

  private drawSun(x: number, y: number, radius: number): void {
    const context = this.context;
    const outer = context.createRadialGradient(x, y, radius * 0.1, x, y, radius * 2.4);
    outer.addColorStop(0, "rgba(255, 245, 175, 0.95)");
    outer.addColorStop(0.36, "rgba(255, 170, 64, 0.5)");
    outer.addColorStop(1, "rgba(255, 124, 41, 0)");

    context.fillStyle = outer;
    context.beginPath();
    context.arc(x, y, radius * 2.4, 0, Math.PI * 2);
    context.fill();

    const core = context.createRadialGradient(x - radius * 0.3, y - radius * 0.35, radius * 0.1, x, y, radius);
    core.addColorStop(0, "#fff9bc");
    core.addColorStop(0.62, "#ffd166");
    core.addColorStop(1, "#d65a31");

    context.fillStyle = core;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();

    if (this.hoveredBodyId === "sun") {
      this.drawLabel("Sol", x, y, radius);
    }
  }

  private drawSaturnRings(x: number, y: number, radius: number): void {
    const context = this.context;
    context.save();
    context.translate(x, y);
    context.rotate(-0.32);
    context.strokeStyle = "rgba(255, 235, 177, 0.72)";
    context.lineWidth = Math.max(1, radius * 0.22);
    context.beginPath();
    context.ellipse(0, 0, radius * 1.9, radius * 0.72, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  private drawRotationMarker(body: CelestialBody, x: number, y: number, radius: number): void {
    if (body.rotationVelocityKmS === null || body.radiusKm === null || body.radiusKm <= 0) {
      return;
    }

    /*
     * La velocidad de rotación del dataset es velocidad tangencial ecuatorial.
     * Con v = omega * r, omega = v / r. El signo conserva rotación retrógrada.
     */
    const omegaRadiansPerSecond = body.rotationVelocityKmS / body.radiusKm;
    const elapsedSeconds = this.elapsedDays * SECONDS_PER_DAY;
    const spinAngle = omegaRadiansPerSecond * elapsedSeconds;

    this.context.strokeStyle = "rgba(255, 255, 255, 0.62)";
    this.context.lineWidth = 1;
    this.context.beginPath();
    this.context.moveTo(x, y);
    this.context.lineTo(x + Math.cos(spinAngle) * radius * 0.88, y + Math.sin(spinAngle) * radius * 0.88);
    this.context.stroke();
  }

  private drawLabel(text: string, x: number, y: number, radius: number): void {
    const context = this.context;
    context.font = "600 13px system-ui, sans-serif";
    const paddingX = 8;
    const paddingY = 5;
    const metrics = context.measureText(text);
    const width = metrics.width + paddingX * 2;
    const height = 24;
    const labelX = Math.min(this.width - width - 10, Math.max(10, x - width / 2));
    const labelY = Math.max(10, y - radius - height - 8);

    context.fillStyle = "rgba(8, 8, 8, 0.84)";
    context.strokeStyle = "rgba(255, 255, 255, 0.2)";
    context.lineWidth = 1;
    this.roundRect(labelX, labelY, width, height, 6);
    context.fill();
    context.stroke();

    context.fillStyle = "#f7efe2";
    context.fillText(text, labelX + paddingX, labelY + paddingY + 11);
  }

  private handlePointerMove = (event: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;
    const center = this.getCenter();
    let nearestBodyId: string | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const position of this.positions) {
      const body = position.body;
      const radius = this.getBodyRadiusPixels(body);
      const screenPosition = body.kind === "star"
        ? center
        : {
            x: center.x + Math.cos(position.angleRad) * this.getOrbitRadiusPixels(position.distanceFromSunAu),
            y: center.y + Math.sin(position.angleRad) * this.getOrbitRadiusPixels(position.distanceFromSunAu)
          };
      const distance = Math.hypot(pointerX - screenPosition.x, pointerY - screenPosition.y);

      if (distance <= radius + 8 && distance < nearestDistance) {
        nearestBodyId = body.id;
        nearestDistance = distance;
      }
    }

    this.hoveredBodyId = nearestBodyId;
    this.canvas.style.cursor = nearestBodyId ? "pointer" : "default";
  };

  private readonly handlePointerLeave = (): void => {
    this.hoveredBodyId = null;
    this.canvas.style.cursor = "default";
  };

  private findPosition(bodyId: string): BodyPosition {
    const position = this.positions.find((candidate) => candidate.body.id === bodyId);
    if (!position) {
      throw new Error(`No se encontró el cuerpo celeste "${bodyId}".`);
    }

    return position;
  }

  private getOrbitRadiusPixels(distanceAu: number): number {
    const planets = this.bodies.filter((body) => body.kind === "planet");
    const distances = planets.map((body) => body.averageDistanceAu).filter((distance) => distance > 0);
    const maxCanvasRadius = Math.min(this.width, this.height) * 0.44;
    const minCanvasRadius = Math.min(this.width, this.height) * 0.1;
    const scale = createLogScale({
      domainMin: Math.min(...distances),
      domainMax: Math.max(...distances),
      rangeMin: minCanvasRadius,
      rangeMax: maxCanvasRadius
    });

    return scale(distanceAu);
  }

  private getBodyRadiusPixels(body: CelestialBody): number {
    if (body.kind === "star") {
      return Math.max(28, Math.min(48, Math.min(this.width, this.height) * 0.052));
    }

    const planetRadii = this.bodies
      .filter((candidate) => candidate.kind === "planet" && candidate.radiusKm !== null)
      .map((candidate) => candidate.radiusKm as number);

    if (body.radiusKm === null) {
      this.reportError(`El radio de ${body.name} no está disponible. Se usó un tamaño visual mínimo.`);
      return 5;
    }

    /*
     * Escala visual propuesta:
     * - Distancias orbitales: log10(UA), para meter 0.39-30.07 UA en pantalla.
     * - Radios planetarios: log10(km), para que Mercurio no desaparezca junto a Júpiter.
     * Mantiene el orden relativo y sacrifica la escala lineal estricta para permitir interacción.
     */
    const scale = createLogScale({
      domainMin: Math.min(...planetRadii),
      domainMax: Math.max(...planetRadii),
      rangeMin: 4,
      rangeMax: Math.max(13, Math.min(22, Math.min(this.width, this.height) * 0.022))
    });

    return scale(body.radiusKm);
  }

  private getCenter(): { x: number; y: number } {
    return {
      x: this.width / 2,
      y: this.height / 2
    };
  }

  private createStars(count: number): readonly Star[] {
    return Array.from({ length: count }, (_, index) => {
      const seed = Math.sin(index * 999.123) * 10_000;
      const nextSeed = Math.sin((index + 11) * 421.77) * 10_000;
      const thirdSeed = Math.sin((index + 23) * 133.37) * 10_000;
      const x = seed - Math.floor(seed);
      const y = nextSeed - Math.floor(nextSeed);
      const shimmer = thirdSeed - Math.floor(thirdSeed);

      return {
        x,
        y,
        radius: 0.35 + shimmer * 1.15,
        alpha: 0.25 + shimmer * 0.55
      };
    });
  }

  private roundRect(x: number, y: number, width: number, height: number, radius: number): void {
    const context = this.context;
    context.beginPath();
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
  }

  private degreesToRadians(value: number): number {
    return (value * Math.PI) / 180;
  }

  private reportError(message: string): void {
    this.onError?.(message);
  }
}
