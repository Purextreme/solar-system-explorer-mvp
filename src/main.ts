import "./style.css";
import { Renderer } from "./scene/Renderer";
import { SolarSystemScene } from "./scene/SolarSystemScene";
import { AnimationSystem } from "./systems/AnimationSystem";
import { InteractionSystem } from "./systems/InteractionSystem";
import { UISystem } from "./systems/UISystem";

const canvas = document.getElementById("solar-system");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing #solar-system canvas");
}

const renderer = new Renderer(canvas);
const ui = new UISystem();
const solarSystem = new SolarSystemScene({
  canvas,
  onSelect: (info) => ui.renderSelection(info)
});
const animation = new AnimationSystem(renderer, solarSystem);

const interactions = new InteractionSystem({
  onPlayToggle: () => {
    animation.setPlaying(!animation.getPlaying());
    interactions.setPlaying(animation.getPlaying());
  },
  onSpeedChange: (speed) => animation.setSpeed(speed),
  onDisplayModeChange: (mode) => {
    solarSystem.setMode(mode);
    ui.setMode(mode);
  },
  onAsteroidToggle: (isVisible) => solarSystem.setAsteroidBeltVisible(isVisible),
  onOrbitToggle: (isVisible) => solarSystem.setOrbitVisible(isVisible),
  onResetView: () => solarSystem.resetView(),
  onFitView: () => solarSystem.fitView()
});

interactions.setPlaying(animation.getPlaying());
animation.start();

window.addEventListener("resize", () => renderer.resize(solarSystem.camera));
