import * as THREE from "three";
import type { PlanetData } from "../types";

const TEXTURE_SIZE = 512;

const textureCache = new Map<string, THREE.CanvasTexture>();

export function createPlanetTexture(data: PlanetData) {
  const cached = textureCache.get(data.key);
  if (cached) {
    return cached;
  }

  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas 2D context is not available");
  }

  context.fillStyle = data.color;
  context.fillRect(0, 0, canvas.width, canvas.height);

  if (data.key === "earth") {
    drawEarth(context);
  } else if (["jupiter", "saturn", "uranus", "neptune"].includes(data.key)) {
    drawGasGiant(context, data);
  } else {
    drawRockyPlanet(context, data);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  textureCache.set(data.key, texture);

  return texture;
}

function drawEarth(context: CanvasRenderingContext2D) {
  const ocean = context.createLinearGradient(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  ocean.addColorStop(0, "#1a4f92");
  ocean.addColorStop(0.5, "#2d7ab8");
  ocean.addColorStop(1, "#123d72");
  context.fillStyle = ocean;
  context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  drawBlob(context, "#4d8d48", 70, 90, 118, 42, 12);
  drawBlob(context, "#6fa45f", 205, 145, 92, 54, 18);
  drawBlob(context, "#d1b06f", 266, 248, 118, 58, 22);
  drawBlob(context, "#5f9a58", 380, 132, 84, 46, 33);
  drawBlob(context, "#4f8d52", 145, 340, 132, 52, 41);
  drawBlob(context, "#c4a36a", 350, 374, 98, 44, 29);

  context.strokeStyle = "rgba(255, 255, 255, 0.54)";
  context.lineWidth = 7;
  context.globalAlpha = 0.55;
  for (let y = 70; y < TEXTURE_SIZE; y += 92) {
    context.beginPath();
    for (let x = -20; x <= TEXTURE_SIZE + 20; x += 18) {
      const wave = Math.sin((x + y) * 0.025) * 14;
      if (x === -20) {
        context.moveTo(x, y + wave);
      } else {
        context.lineTo(x, y + wave);
      }
    }
    context.stroke();
  }
  context.globalAlpha = 1;
}

function drawGasGiant(context: CanvasRenderingContext2D, data: PlanetData) {
  const base = new THREE.Color(data.color);
  const stripeCount = data.key === "jupiter" ? 18 : 13;

  for (let index = 0; index < stripeCount; index += 1) {
    const y = (index / stripeCount) * TEXTURE_SIZE;
    const height = TEXTURE_SIZE / stripeCount + 6;
    const variant = cloneColor(base).offsetHSL(0, -0.05 + random(index, data.key) * 0.12, -0.18 + random(index + 3, data.key) * 0.34);
    context.fillStyle = `#${variant.getHexString()}`;
    context.fillRect(0, y, TEXTURE_SIZE, height);

    context.globalAlpha = 0.22;
    context.fillStyle = index % 2 === 0 ? "#ffffff" : "#392816";
    context.fillRect(0, y + height * 0.28, TEXTURE_SIZE, Math.max(2, height * 0.12));
    context.globalAlpha = 1;
  }

  if (data.key === "jupiter") {
    context.fillStyle = "rgba(166, 82, 52, 0.82)";
    context.beginPath();
    context.ellipse(350, 292, 54, 28, -0.18, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(255, 224, 190, 0.36)";
    context.lineWidth = 6;
    context.stroke();
  }

  if (data.key === "uranus" || data.key === "neptune") {
    context.globalAlpha = 0.28;
    context.fillStyle = "#ffffff";
    for (let y = 46; y < TEXTURE_SIZE; y += 86) {
      context.fillRect(0, y, TEXTURE_SIZE, 5);
    }
    context.globalAlpha = 1;
  }
}

function drawRockyPlanet(context: CanvasRenderingContext2D, data: PlanetData) {
  const base = new THREE.Color(data.color);
  const image = context.getImageData(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

  for (let y = 0; y < TEXTURE_SIZE; y += 1) {
    for (let x = 0; x < TEXTURE_SIZE; x += 1) {
      const value =
        Math.sin(x * 0.05 + random(y, data.key) * 6) * 0.5 +
        Math.sin((x + y) * 0.025) * 0.35 +
        random(x * 13 + y * 7, data.key) * 0.55;
      const color = cloneColor(base).offsetHSL(0, 0.02, (value - 0.7) * 0.16);
      const offset = (y * TEXTURE_SIZE + x) * 4;
      image.data[offset] = color.r * 255;
      image.data[offset + 1] = color.g * 255;
      image.data[offset + 2] = color.b * 255;
      image.data[offset + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);

  const craterCount = data.key === "mercury" ? 42 : data.key === "mars" ? 24 : 14;
  for (let index = 0; index < craterCount; index += 1) {
    const x = random(index * 17, data.key) * TEXTURE_SIZE;
    const y = random(index * 29, data.key) * TEXTURE_SIZE;
    const radius = 5 + random(index * 41, data.key) * 18;
    context.strokeStyle = "rgba(25, 20, 18, 0.25)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "rgba(255, 245, 220, 0.08)";
    context.beginPath();
    context.arc(x - radius * 0.25, y - radius * 0.25, radius * 0.58, 0, Math.PI * 2);
    context.fill();
  }
}

function drawBlob(
  context: CanvasRenderingContext2D,
  color: string,
  x: number,
  y: number,
  width: number,
  height: number,
  seed: number
) {
  context.fillStyle = color;
  context.beginPath();
  for (let index = 0; index < 18; index += 1) {
    const angle = (index / 18) * Math.PI * 2;
    const radius = 0.78 + random(index + seed, color) * 0.34;
    const px = x + Math.cos(angle) * width * radius;
    const py = y + Math.sin(angle) * height * radius;
    if (index === 0) {
      context.moveTo(px, py);
    } else {
      context.lineTo(px, py);
    }
  }
  context.closePath();
  context.fill();
}

function cloneColor(color: THREE.Color) {
  return new THREE.Color(color.r, color.g, color.b);
}

function random(seed: number, salt: string) {
  let saltValue = 0;
  for (let index = 0; index < salt.length; index += 1) {
    saltValue += salt.charCodeAt(index) * (index + 1);
  }
  const value = Math.sin(seed * 12.9898 + saltValue * 78.233) * 43758.5453;
  return value - Math.floor(value);
}
