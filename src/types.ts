export interface Cargo {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  isAttached: boolean;
  label: string;
}

export interface CraneState {
  trolleyX: number;
  hookY: number;
  isMagnetActive: boolean;
  attachedCargoId: string | null;
}

export interface SimulationConfig {
  trolleyMinX: number;
  trolleyMaxX: number;
  hookMinY: number;
  hookMaxY: number;
  groundY: number;
  trolleySpeed: number;
  hookSpeed: number;
}
