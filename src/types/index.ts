import type * as THREE from "three";

export type DisplayMode = "enhanced" | "distance";

export type SelectableKind = "sun" | "planet";

export interface BodyInfo {
  nameCn: string;
  nameEn: string;
  type: string;
  diameterKm: number;
  distanceFromSun: string;
  orbitalPeriod: string;
  description: string;
}

export interface PlanetData extends BodyInfo {
  key: string;
  color: string;
  distanceAu: number;
  orbitalPeriodDays: number;
  visualRadius: number;
  enhancedDistance: number;
  initialAngle: number;
}

export interface SelectableObject {
  kind: SelectableKind;
  key: string;
  info: BodyInfo;
  object: THREE.Object3D;
}
