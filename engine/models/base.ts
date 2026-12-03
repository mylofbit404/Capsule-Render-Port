import { CapsuleModel } from "../model.js";

export abstract class NormalModel extends CapsuleModel {
  render(): string {
    return `<svg width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" xmlns="http://www.w3.org/2000/svg">${this.drawStyle()}<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.width} ${this.height}">${this.drawGradient()}${this.content()}</svg>${this.drawText()}${this.drawDesc()}</svg>`;
  }
}

export abstract class AnimationModel extends CapsuleModel {
  render(): string {
    return `<svg width="${this.width}" height="${this.height}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="z-index:1;position:relative" viewBox="0 0 ${this.width} ${this.height}">${this.drawStyle()}${this.drawGradient()}${this.content()}${this.drawText()}${this.drawDesc()}</svg>`;
  }
}
