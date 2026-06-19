import * as THREE from "three";
import { ASTEROID_BELT, DISTANCE_MODE_AU_SCALE } from "../data/config";
import type { DisplayMode } from "../types";

interface AsteroidSeed {
  angle: number;
  normalizedRadius: number;
  size: number;
  y: number;
}

export class AsteroidBelt {
  readonly points: THREE.Points;
  private readonly geometry = new THREE.BufferGeometry();
  private readonly material: THREE.PointsMaterial;
  private readonly seeds: AsteroidSeed[] = [];

  constructor(mode: DisplayMode) {
    for (let index = 0; index < ASTEROID_BELT.count; index += 1) {
      this.seeds.push({
        angle: this.random(index * 9.13) * Math.PI * 2,
        normalizedRadius: this.random(index * 5.71),
        size: 0.045 + this.random(index * 2.37) * 0.055,
        y: (this.random(index * 3.61) - 0.5) * 0.9
      });
    }

    this.material = new THREE.PointsMaterial({
      color: "#b8aa96",
      size: 0.105,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.72
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.name = "Asteroid Belt";
    this.setMode(mode);
  }

  update(deltaSeconds: number) {
    this.points.rotation.y += deltaSeconds * 0.01;
  }

  setMode(mode: DisplayMode) {
    const vertices: number[] = [];
    const sizes: number[] = [];
    const inner = mode === "distance" ? ASTEROID_BELT.innerAu * DISTANCE_MODE_AU_SCALE : ASTEROID_BELT.enhancedInner;
    const outer = mode === "distance" ? ASTEROID_BELT.outerAu * DISTANCE_MODE_AU_SCALE : ASTEROID_BELT.enhancedOuter;

    for (const seed of this.seeds) {
      const radius = inner + (outer - inner) * seed.normalizedRadius;
      vertices.push(Math.cos(seed.angle) * radius, seed.y, Math.sin(seed.angle) * radius);
      sizes.push(seed.size);
    }

    this.geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    this.geometry.setAttribute("size", new THREE.Float32BufferAttribute(sizes, 1));
    this.geometry.computeBoundingSphere();
  }

  setVisible(isVisible: boolean) {
    this.points.visible = isVisible;
  }

  private random(seed: number) {
    const value = Math.sin(seed + 17.31) * 10000;
    return value - Math.floor(value);
  }
}
