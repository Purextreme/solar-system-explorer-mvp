import * as THREE from "three";
import { AsteroidBelt } from "../celestial/AsteroidBelt";
import { Planet } from "../celestial/Planet";
import { Sun } from "../celestial/Sun";
import { PLANETS } from "../data/planets";
import type { BodyInfo, DisplayMode, SelectableObject } from "../types";
import { CameraController } from "./CameraController";

interface SolarSystemSceneOptions {
  canvas: HTMLCanvasElement;
  onSelect: (info: BodyInfo) => void;
}

export class SolarSystemScene {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1800);
  readonly cameraController: CameraController;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly sun = new Sun();
  private readonly planets: Planet[];
  private readonly asteroidBelt: AsteroidBelt;
  private readonly selectableObjects: SelectableObject[] = [];
  private selectedKey: string | null = null;
  private mode: DisplayMode = "enhanced";
  private elapsedDays = 0;

  constructor(private readonly options: SolarSystemSceneOptions) {
    this.cameraController = new CameraController(this.camera, options.canvas);
    this.planets = PLANETS.map((planet) => new Planet(planet, this.mode));
    this.asteroidBelt = new AsteroidBelt(this.mode);

    this.scene.background = new THREE.Color("#050812");
    this.scene.add(new THREE.AmbientLight("#7f91b8", 0.16));
    const fillLight = new THREE.DirectionalLight("#9bbcff", 0.32);
    fillLight.position.set(-80, 120, 60);
    this.scene.add(fillLight);
    this.scene.add(this.createStarField());
    this.scene.add(this.sun.mesh);
    this.scene.add(this.asteroidBelt.points);

    this.selectableObjects.push(this.sun.selectable);
    for (const planet of this.planets) {
      this.scene.add(planet.pivot);
      this.scene.add(planet.orbit.object);
      this.selectableObjects.push(planet.selectable);
    }

    options.canvas.addEventListener("pointerdown", this.handlePointerDown);
  }

  update(deltaSeconds: number, daysPerSecond: number, isPlaying: boolean) {
    if (isPlaying) {
      this.elapsedDays += deltaSeconds * daysPerSecond;
      for (const planet of this.planets) {
        planet.update(this.elapsedDays);
      }
    }

    this.sun.mesh.rotation.y += deltaSeconds * 0.12;
    this.asteroidBelt.update(deltaSeconds);
    this.cameraController.update();
  }

  setMode(mode: DisplayMode) {
    this.mode = mode;
    for (const planet of this.planets) {
      planet.setMode(mode);
    }
    this.asteroidBelt.setMode(mode);
    this.cameraController.fit(mode);
  }

  setAsteroidBeltVisible(isVisible: boolean) {
    this.asteroidBelt.setVisible(isVisible);
  }

  setOrbitVisible(isVisible: boolean) {
    for (const planet of this.planets) {
      planet.setOrbitVisible(isVisible);
    }
  }

  resetView() {
    this.cameraController.reset();
  }

  fitView() {
    this.cameraController.fit(this.mode);
  }

  dispose() {
    this.options.canvas.removeEventListener("pointerdown", this.handlePointerDown);
  }

  private handlePointerDown = (event: PointerEvent) => {
    const bounds = this.options.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    this.pointer.y = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1);

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const targets = this.selectableObjects.map((item) => item.object);
    const hits = this.raycaster.intersectObjects(targets, true);
    const selected = hits
      .map((hit) => this.findSelectable(hit.object))
      .find((item): item is SelectableObject => Boolean(item));

    if (selected) {
      this.select(selected);
    }
  };

  private select(selected: SelectableObject) {
    this.selectedKey = selected.key;
    this.sun.setHighlighted(selected.key === "sun");

    for (const planet of this.planets) {
      planet.setHighlighted(planet.data.key === selected.key);
    }

    this.options.onSelect(selected.info);
  }

  private findSelectable(object: THREE.Object3D) {
    let current: THREE.Object3D | null = object;

    while (current) {
      const selected = this.selectableObjects.find((item) => item.object === current);
      if (selected) {
        return selected;
      }
      current = current.parent;
    }

    return null;
  }

  private createStarField() {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const colors: number[] = [];
    const color = new THREE.Color();

    for (let index = 0; index < 1800; index += 1) {
      const radius = 420 + this.random(index * 3.17) * 620;
      const theta = this.random(index * 5.11) * Math.PI * 2;
      const phi = Math.acos(this.random(index * 7.43) * 2 - 1);
      vertices.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
      );

      color.setHSL(0.58 + this.random(index * 2.9) * 0.12, 0.38, 0.72 + this.random(index * 4.5) * 0.22);
      colors.push(color.r, color.g, color.b);
    }

    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

    return new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        size: 1.05,
        vertexColors: true,
        transparent: true,
        opacity: 0.86,
        sizeAttenuation: true
      })
    );
  }

  private random(seed: number) {
    const value = Math.sin(seed + 53.7) * 10000;
    return value - Math.floor(value);
  }
}
