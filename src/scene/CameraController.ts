import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CAMERA, SCENE_LIMITS } from "../data/config";
import type { DisplayMode } from "../types";

export class CameraController {
  readonly controls: OrbitControls;

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    domElement: HTMLElement
  ) {
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.screenSpacePanning = true;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 820;
    this.reset();
  }

  update() {
    this.controls.update();
  }

  reset() {
    this.camera.position.set(CAMERA.position.x, CAMERA.position.y, CAMERA.position.z);
    this.controls.target.set(CAMERA.target.x, CAMERA.target.y, CAMERA.target.z);
    this.controls.update();
  }

  fit(mode: DisplayMode) {
    const radius = mode === "distance" ? SCENE_LIMITS.distanceRadius : SCENE_LIMITS.enhancedRadius;
    this.camera.position.set(radius * 0.18, radius * 0.88, radius * 1.18);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }
}
