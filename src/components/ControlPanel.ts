import type { BodyPosition, CelestialBody, SimulationState } from "../types.js";
import { formatAu, formatKm, formatMass, formatNullableDays, formatNullableKm, formatNullableVelocity } from "../utils/formatters.js";
import { SolarSystemSimulator } from "../core/SolarSystemSimulator.js";

interface ControlPanelOptions {
  root: HTMLElement;
  simulator: SolarSystemSimulator;
  bodies: readonly CelestialBody[];
}

export class ControlPanel {
  private readonly simulator: SolarSystemSimulator;
  private readonly bodies: readonly CelestialBody[];
  private readonly speedInput: HTMLInputElement;
  private readonly speedOutput: HTMLOutputElement;
  private readonly pauseButton: HTMLButtonElement;
  private readonly fromSelect: HTMLSelectElement;
  private readonly toSelect: HTMLSelectElement;
  private readonly distanceOutput: HTMLOutputElement;
  private readonly inspectorSelect: HTMLSelectElement;
  private readonly bodyDetails: HTMLDListElement;
  private readonly elapsedOutput: HTMLElement;

  constructor(options: ControlPanelOptions) {
    this.simulator = options.simulator;
    this.bodies = options.bodies;
    this.speedInput = this.query(options.root, "#time-speed", HTMLInputElement);
    this.speedOutput = this.query(options.root, "#time-speed-output", HTMLOutputElement);
    this.pauseButton = this.query(options.root, "#pause-toggle", HTMLButtonElement);
    this.fromSelect = this.query(options.root, "#from-body", HTMLSelectElement);
    this.toSelect = this.query(options.root, "#to-body", HTMLSelectElement);
    this.distanceOutput = this.query(options.root, "#distance-output", HTMLOutputElement);
    this.inspectorSelect = this.query(options.root, "#body-inspector", HTMLSelectElement);
    this.bodyDetails = this.query(options.root, "#body-details", HTMLDListElement);
    this.elapsedOutput = this.query(document, "#elapsed-time", HTMLElement);

    this.populateSelectors();
    this.bindEvents();
    this.updateSpeedOutput();
    this.updateBodyDetails();
  }

  update(_positions: readonly BodyPosition[], state: SimulationState): void {
    this.elapsedOutput.textContent = `Día ${state.elapsedDays.toFixed(1)}`;
    this.updateDistance();
  }

  private populateSelectors(): void {
    const options = this.bodies.map((body) => new Option(body.name, body.id));
    this.fromSelect.replaceChildren(...options.map((option) => option.cloneNode(true)));
    this.toSelect.replaceChildren(...options.map((option) => option.cloneNode(true)));
    this.inspectorSelect.replaceChildren(...options.map((option) => option.cloneNode(true)));

    this.fromSelect.value = "earth";
    this.toSelect.value = "mars";
    this.inspectorSelect.value = "earth";
  }

  private bindEvents(): void {
    this.speedInput.addEventListener("input", () => {
      this.simulator.setTimeScale(this.readSpeed());
      this.updateSpeedOutput();
    });

    this.pauseButton.addEventListener("click", () => {
      const nextPausedState = this.pauseButton.getAttribute("aria-pressed") !== "true";
      this.pauseButton.setAttribute("aria-pressed", String(nextPausedState));
      this.pauseButton.textContent = nextPausedState ? "Reanudar" : "Pausar";
      this.simulator.setPaused(nextPausedState);
    });

    this.fromSelect.addEventListener("change", () => this.updateDistance());
    this.toSelect.addEventListener("change", () => this.updateDistance());
    this.inspectorSelect.addEventListener("change", () => this.updateBodyDetails());
  }

  private updateSpeedOutput(): void {
    this.speedOutput.textContent = `${this.readSpeed().toLocaleString("es-ES")} días/s`;
  }

  private updateDistance(): void {
    try {
      const result = this.simulator.getDistanceBetween(this.fromSelect.value, this.toSelect.value);
      this.distanceOutput.value = `${result.from.name} - ${result.to.name}: ${formatKm(result.distanceKm)} | ${formatAu(result.distanceAu)}`;
    } catch (error) {
      this.distanceOutput.value = error instanceof Error ? error.message : "No se pudo calcular la distancia.";
    }
  }

  private updateBodyDetails(): void {
    const body = this.bodies.find((candidate) => candidate.id === this.inspectorSelect.value);
    if (!body) {
      this.bodyDetails.replaceChildren(this.createDetail("Estado", "Dato no disponible"));
      return;
    }

    this.bodyDetails.replaceChildren(
      this.createDetail("Masa", formatMass(body.massKg)),
      this.createDetail("Radio medio", formatNullableKm(body.radiusKm)),
      this.createDetail("Distancia media", formatAu(body.averageDistanceAu)),
      this.createDetail("Periodo orbital", formatNullableDays(body.orbitalPeriodDays)),
      this.createDetail("Velocidad rotación", formatNullableVelocity(body.rotationVelocityKmS))
    );
  }

  private createDetail(label: string, value: string): HTMLElement {
    const wrapper = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    wrapper.append(term, description);
    return wrapper;
  }

  private readSpeed(): number {
    const value = Number.parseFloat(this.speedInput.value);
    return Number.isFinite(value) ? value : 0;
  }

  private query<T extends Element>(
    scope: Document | HTMLElement,
    selector: string,
    constructor: { new (...args: never[]): T }
  ): T {
    const element = scope.querySelector(selector);
    if (!(element instanceof constructor)) {
      throw new Error(`No se encontró el elemento requerido: ${selector}`);
    }

    return element;
  }
}
