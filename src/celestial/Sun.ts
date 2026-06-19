import * as THREE from "three";
import { SUN_INFO } from "../data/planets";
import type { SelectableObject } from "../types";

export class Sun {
  readonly mesh: THREE.Mesh;
  readonly light: THREE.PointLight;
  readonly selectable: SelectableObject;

  constructor() {
    const geometry = new THREE.SphereGeometry(4.2, 48, 32);
    const material = new THREE.MeshBasicMaterial({ color: "#ffd06a" });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = "Sun";

    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(5.7, 48, 32),
      new THREE.MeshBasicMaterial({
        color: "#ffb347",
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.mesh.add(glow);

    this.light = new THREE.PointLight("#fff2c4", 4.6, 900, 1.05);
    this.mesh.add(this.light);

    this.selectable = {
      kind: "sun",
      key: "sun",
      info: SUN_INFO,
      object: this.mesh
    };
  }

  setHighlighted(isHighlighted: boolean) {
    const material = this.mesh.material as THREE.MeshBasicMaterial;
    material.color.set(isHighlighted ? "#fff1b0" : "#ffd06a");
  }
}
