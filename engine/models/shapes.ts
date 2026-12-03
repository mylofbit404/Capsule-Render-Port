import { NormalModel } from "./base.js";

export class Rect extends NormalModel {
  content(): string {
    return `<path fill="${this.color}" ${this.reversal} fill-opacity="1" d="m 0 0 l 0 ${this.height} l ${this.width} 0 l 0 -${this.height} z"></path>`;
  }
}

export class Rounded extends NormalModel {
  content(): string {
    const bottom = this.height - 61;

    return `<path fill="${this.color}" ${this.reversal} fill-opacity="1" d="M 61 0 L 793 0 Q ${this.width} 0 ${this.width} 61 L ${this.width} ${bottom} Q ${this.width} ${this.height} 793 ${this.height} L 61 ${this.height} Q 0 ${this.height} 0 ${bottom} L 0 61 Q 0 0 61 0 z"></path>`;
  }
}

export class Slice extends NormalModel {
  content(): string {
    return `<path fill="${this.color}" ${this.reversal} fill-opacity="1" d="m 0 0 l ${this.width} ${this.height} l 0 -${this.height} l -${this.width} 0 z"></path>`;
  }
}

export class Shark extends NormalModel {
  content(): string {
    const top = this.height - 95;
    const bottom = this.height + 27;

    return `<path fill="${this.color}" ${this.reversal} fill-opacity="1" d="M 0 ${top} C 61 ${bottom} 61 ${bottom} 122 ${top} C 183 ${bottom} 183 ${bottom} 244 ${top} C 305 ${bottom} 305 ${bottom} 366 ${top} C 427 ${bottom} 427 ${bottom} 488 ${top} C 549 ${bottom} 549 ${bottom} 610 ${top} C 671 ${bottom} 671 ${bottom} 732 ${top} C 793 ${bottom} 793 ${bottom} ${this.width} ${top} L ${this.width} 0 L 0 0 L 0 305"></path>`;
  }
}

export class Soft extends NormalModel {
  content(): string {
    return `<rect xmlns="http://www.w3.org/2000/svg" ${this.reversal} rx="4.5" height="${this.height}" width="100%" fill="${this.color}" stroke-opacity="1"/>`;
  }
}

export class Egg extends NormalModel {
  content(): string {
    const third = this.height / 3;

    return `<path fill="${this.color}" ${this.reversal} fill-opacity="1" d="M 427 ${this.height} Q 327 ${third} 213.5 ${this.height} Q 100 ${third} 0 ${this.height} Q 50 0 427 0 Q 750 0 ${this.width} ${this.height} Q 727 ${third} 639.5 ${this.height} Q 527 ${third} 427 ${this.height}"></path>`;
  }
}

export class Wave extends NormalModel {
  content(): string {
    const height = this.height - 120;
    const points = [
      70 + height,
      -55 + height,
      55 + height,
      60 + height,
      50 + height,
      75 + height,
    ];

    return `<path fill="${this.color}" ${this.reversal} fill-opacity="1" d="m 0 0 T 0 ${points[0]} Q 110 ${points[1]} 220 ${points[2]} T 440 ${points[3]} T 660 ${points[4]} T 880 ${points[5]} T 880 0 z"></path>`;
  }
}

export class Cylinder extends NormalModel {
  content(): string {
    const edge = this.height / 2;

    return `<path fill="${this.color}" ${this.reversal} fill-opacity="1" d="M 61 0 L ${this.width - edge} 0 A 50 50 0 1 1 ${this.width - edge} ${this.height} L ${edge} ${this.height} A 50 50 0 1 1 ${edge} 0 "></path>`;
  }
}

export class Transparent extends NormalModel {
  content(): string {
    return this.drawGradient();
  }
}

export class Speech extends NormalModel {
  content(): string {
    const tailSize = Math.min(this.height * 0.2, 40);
    const tailPosition = this.width - 100;
    const bottom = this.height - tailSize;

    const path = [
      `M 30 0`,
      `H ${this.width - 30}`,
      `C ${this.width - 15} 0, ${this.width} 15, ${this.width} 30`,
      `V ${bottom - 30}`,
      `C ${this.width} ${bottom - 15}, ${this.width - 15} ${bottom}, ${this.width - 30} ${bottom}`,
      `H ${tailPosition + tailSize}`,
      `L ${tailPosition} ${this.height}`,
      `L ${tailPosition - tailSize} ${bottom}`,
      `H 30`,
      `C 15 ${bottom}, 0 ${bottom - 15}, 0 ${bottom - 30}`,
      `V 30`,
      `C 0 15, 15 0, 30 0`,
      `Z`,
    ].join(" ");

    return `<path fill="${this.color}" ${this.reversal} fill-opacity="1" d="${path}"></path>`;
  }
}
