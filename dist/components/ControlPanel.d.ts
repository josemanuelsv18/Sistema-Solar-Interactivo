import type { BodyPosition, CelestialBody, SimulationState } from "../types.js";
import { SolarSystemSimulator } from "../core/SolarSystemSimulator.js";
interface ControlPanelOptions {
    root: HTMLElement;
    simulator: SolarSystemSimulator;
    bodies: readonly CelestialBody[];
}
export declare class ControlPanel {
    private readonly simulator;
    private readonly bodies;
    private readonly speedInput;
    private readonly speedOutput;
    private readonly pauseButton;
    private readonly fromSelect;
    private readonly toSelect;
    private readonly distanceOutput;
    private readonly inspectorSelect;
    private readonly bodyDetails;
    private readonly elapsedOutput;
    constructor(options: ControlPanelOptions);
    update(_positions: readonly BodyPosition[], state: SimulationState): void;
    private populateSelectors;
    private bindEvents;
    private updateSpeedOutput;
    private updateDistance;
    private updateBodyDetails;
    private createDetail;
    private readSpeed;
    private query;
}
export {};
