import type { DisplayMode } from "../types";

interface InteractionSystemOptions {
  onPlayToggle: () => void;
  onSpeedChange: (speed: number) => void;
  onDisplayModeChange: (mode: DisplayMode) => void;
  onAsteroidToggle: (isVisible: boolean) => void;
  onOrbitToggle: (isVisible: boolean) => void;
  onResetView: () => void;
  onFitView: () => void;
}

export class InteractionSystem {
  readonly playButton = this.getElement<HTMLButtonElement>("play-toggle");
  readonly speedRange = this.getElement<HTMLInputElement>("speed-range");
  readonly speedValue = this.getElement<HTMLOutputElement>("speed-value");
  readonly displayMode = this.getElement<HTMLSelectElement>("display-mode");
  readonly asteroidToggle = this.getElement<HTMLInputElement>("asteroid-toggle");
  readonly orbitToggle = this.getElement<HTMLInputElement>("orbit-toggle");
  readonly resetButton = this.getElement<HTMLButtonElement>("reset-view");
  readonly fitButton = this.getElement<HTMLButtonElement>("fit-view");

  constructor(private readonly options: InteractionSystemOptions) {
    this.playButton.addEventListener("click", options.onPlayToggle);
    this.speedRange.addEventListener("input", this.handleSpeedChange);
    this.displayMode.addEventListener("change", this.handleModeChange);
    this.asteroidToggle.addEventListener("change", () => options.onAsteroidToggle(this.asteroidToggle.checked));
    this.orbitToggle.addEventListener("change", () => options.onOrbitToggle(this.orbitToggle.checked));
    this.resetButton.addEventListener("click", options.onResetView);
    this.fitButton.addEventListener("click", options.onFitView);
  }

  setPlaying(isPlaying: boolean) {
    this.playButton.textContent = isPlaying ? "暂停" : "播放";
  }

  private handleSpeedChange = () => {
    const speed = Number.parseFloat(this.speedRange.value);
    this.speedValue.value = `${Number.isInteger(speed) ? speed.toFixed(0) : speed.toFixed(1)}x`;
    this.options.onSpeedChange(speed);
  };

  private handleModeChange = () => {
    this.options.onDisplayModeChange(this.displayMode.value as DisplayMode);
  };

  private getElement<T extends HTMLElement>(id: string) {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`Missing element: #${id}`);
    }
    return element as T;
  }
}
