import type { BodyInfo, DisplayMode } from "../types";

export class UISystem {
  private readonly selectionInfo = this.getElement<HTMLElement>("selection-info");
  private readonly hint = document.querySelector<HTMLElement>(".info-panel__hint");
  private readonly modeNote = this.getElement<HTMLElement>("mode-note");

  renderSelection(info: BodyInfo) {
    if (this.hint) {
      this.hint.hidden = true;
    }

    this.selectionInfo.innerHTML = `
      <article class="planet-info">
        <h2>${info.nameCn}<span>${info.nameEn}</span></h2>
        <dl>
          <dt>类型</dt><dd>${info.type}</dd>
          <dt>直径</dt><dd>${this.formatKm(info.diameterKm)}</dd>
          <dt>距太阳平均距离</dt><dd>${info.distanceFromSun}</dd>
          <dt>公转周期</dt><dd>${info.orbitalPeriod}</dd>
        </dl>
        <p>${info.description}</p>
      </article>
    `;
  }

  setMode(mode: DisplayMode) {
    this.modeNote.hidden = mode !== "distance";
  }

  private formatKm(value: number) {
    return `${value.toLocaleString("zh-CN")} km`;
  }

  private getElement<T extends HTMLElement>(id: string) {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`Missing element: #${id}`);
    }
    return element as T;
  }
}
