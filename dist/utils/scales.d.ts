export interface LogScaleConfig {
    domainMin: number;
    domainMax: number;
    rangeMin: number;
    rangeMax: number;
}
export declare function createLogScale(config: LogScaleConfig): (value: number) => number;
