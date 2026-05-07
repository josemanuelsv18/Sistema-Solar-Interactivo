import { ControlPanel } from "./components/ControlPanel.js";
import { CELESTIAL_BODIES } from "./constants/astronomy.js";
import { SolarSystemSimulator } from "./core/SolarSystemSimulator.js";

class SolarSystemApp {
  private simulator: SolarSystemSimulator | null = null;
  private controls: ControlPanel | null = null;

  start(): void {
    try {
      const canvas = this.query(document, "#solar-canvas", HTMLCanvasElement);
      const root = this.query(document, ".app-shell", HTMLElement);
      const errorOutput = this.query(document, "#app-error", HTMLParagraphElement);

      this.simulator = new SolarSystemSimulator({
        canvas,
        bodies: CELESTIAL_BODIES,
        initialTimeScaleDaysPerSecond: 120,
        onFrame: (positions, state) => this.controls?.update(positions, state),
        onError: (message) => this.showError(errorOutput, message)
      });

      this.controls = new ControlPanel({
        root,
        simulator: this.simulator,
        bodies: CELESTIAL_BODIES
      });

      this.simulator.start();
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo iniciar la aplicación.";
      const errorOutput = document.querySelector("#app-error");
      if (errorOutput instanceof HTMLParagraphElement) {
        this.showError(errorOutput, message);
      } else {
        console.error(message);
      }
    }
  }

  private showError(element: HTMLParagraphElement, message: string): void {
    element.hidden = false;
    element.textContent = message;
  }

  private query<T extends Element>(
    scope: Document | HTMLElement,
    selector: string,
    constructor: { new (...args: never[]): T }
  ): T {
    const element = scope.querySelector(selector);
    if (!(element instanceof constructor)) {
      throw new Error(`Falta el elemento requerido: ${selector}`);
    }

    return element;
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new SolarSystemApp().start();
});
