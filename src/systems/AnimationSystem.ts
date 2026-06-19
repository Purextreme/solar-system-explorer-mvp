import { ANIMATION } from "../data/config";
import { Renderer } from "../scene/Renderer";
import { SolarSystemScene } from "../scene/SolarSystemScene";

export class AnimationSystem {
  private isRunning = false;
  private isPlaying = true;
  private speed = ANIMATION.defaultSpeed;
  private lastTime = 0;
  private frameId = 0;

  constructor(
    private readonly renderer: Renderer,
    private readonly solarSystem: SolarSystemScene
  ) {}

  start() {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.lastTime = performance.now();
    this.frameId = window.requestAnimationFrame(this.tick);
  }

  stop() {
    this.isRunning = false;
    window.cancelAnimationFrame(this.frameId);
  }

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
  }

  getPlaying() {
    return this.isPlaying;
  }

  setSpeed(speed: number) {
    this.speed = speed;
  }

  private tick = (time: number) => {
    const deltaSeconds = Math.min((time - this.lastTime) / 1000, 0.08);
    this.lastTime = time;

    this.solarSystem.update(deltaSeconds, ANIMATION.baseDaysPerSecond * this.speed, this.isPlaying);
    this.renderer.render(this.solarSystem.scene, this.solarSystem.camera);

    if (this.isRunning) {
      this.frameId = window.requestAnimationFrame(this.tick);
    }
  };
}
