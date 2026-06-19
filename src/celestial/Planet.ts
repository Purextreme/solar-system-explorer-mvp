import * as THREE from "three";
import { DISTANCE_MODE_AU_SCALE } from "../data/config";
import type { DisplayMode, PlanetData, SelectableObject } from "../types";
import { OrbitLine } from "./OrbitLine";
import { createPlanetTexture } from "./planetTextures";

export class Planet {
  readonly data: PlanetData;
  readonly pivot = new THREE.Group();
  readonly mesh: THREE.Mesh;
  readonly orbit: OrbitLine;
  readonly selectable: SelectableObject;

  private currentDistance = 0;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(data: PlanetData, mode: DisplayMode) {
    this.data = data;
    this.material = new THREE.MeshStandardMaterial({
      map: createPlanetTexture(data),
      color: "#ffffff",
      roughness: data.key === "earth" ? 0.58 : 0.82,
      metalness: 0,
      emissive: "#000000"
    });

    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(data.visualRadius, 56, 32),
      this.material
    );
    this.mesh.name = data.nameEn;
    this.mesh.userData.key = data.key;

    this.orbit = new OrbitLine(this.getDistanceForMode(mode));
    this.pivot.add(this.mesh);
    this.setMode(mode);

    if (data.key === "saturn") {
      this.mesh.add(this.createSaturnRing());
    }

    this.selectable = {
      kind: "planet",
      key: data.key,
      info: data,
      object: this.mesh
    };
  }

  update(elapsedDays: number) {
    this.pivot.rotation.y =
      this.data.initialAngle + (elapsedDays / this.data.orbitalPeriodDays) * Math.PI * 2;
    this.mesh.rotation.y += 0.008;
  }

  setMode(mode: DisplayMode) {
    this.currentDistance = this.getDistanceForMode(mode);
    this.mesh.position.set(this.currentDistance, 0, 0);
    this.orbit.setRadius(this.currentDistance);
  }

  setHighlighted(isHighlighted: boolean) {
    this.material.emissive.set(isHighlighted ? this.data.color : "#000000");
    this.material.emissiveIntensity = isHighlighted ? 0.38 : 0;
    this.mesh.scale.setScalar(isHighlighted ? 1.18 : 1);
    this.orbit.setHighlighted(isHighlighted);
  }

  setOrbitVisible(isVisible: boolean) {
    this.orbit.setVisible(isVisible);
  }

  getDistance() {
    return this.currentDistance;
  }

  private getDistanceForMode(mode: DisplayMode) {
    if (mode === "distance") {
      return this.data.distanceAu * DISTANCE_MODE_AU_SCALE;
    }

    return this.data.enhancedDistance;
  }

  private createSaturnRing() {
    const geometry = new THREE.RingGeometry(
      this.data.visualRadius * 1.35,
      this.data.visualRadius * 2.1,
      80
    );
    const material = new THREE.MeshBasicMaterial({
      color: "#d8c393",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.48
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.x = Math.PI / 2.65;
    return ring;
  }
}
