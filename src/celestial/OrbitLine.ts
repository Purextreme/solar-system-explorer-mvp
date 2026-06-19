import * as THREE from "three";

export class OrbitLine {
  readonly object: THREE.LineLoop;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.LineBasicMaterial;
  private readonly baseColor: THREE.Color;

  constructor(radius: number, color = "#36547f") {
    this.geometry = new THREE.BufferGeometry();
    this.baseColor = new THREE.Color(color);
    this.material = new THREE.LineBasicMaterial({
      color: this.baseColor,
      transparent: true,
      opacity: 0.58
    });
    this.object = new THREE.LineLoop(this.geometry, this.material);
    this.object.rotation.x = Math.PI / 2;
    this.setRadius(radius);
  }

  setRadius(radius: number) {
    const segments = 192;
    const vertices: number[] = [];

    for (let index = 0; index < segments; index += 1) {
      const angle = (index / segments) * Math.PI * 2;
      vertices.push(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    }

    this.geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    this.geometry.computeBoundingSphere();
  }

  setHighlighted(isHighlighted: boolean) {
    this.material.color.set(isHighlighted ? "#ffffff" : this.baseColor);
    this.material.opacity = isHighlighted ? 0.95 : 0.58;
  }

  setVisible(isVisible: boolean) {
    this.object.visible = isVisible;
  }
}
