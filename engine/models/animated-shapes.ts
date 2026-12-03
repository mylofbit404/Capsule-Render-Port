import { AnimationModel } from "./base.js";

export class Waving extends AnimationModel {
  content(): string {
    const { width, height, color, reversal } = this;

    return `<g transform="translate(${width / 2}, ${height / 2}) scale(1, 1) translate(-427, -${height / 2})"><path d="" fill="${color}" opacity="0.4" ${reversal}><animate attributeName="d" dur="20s" repeatCount="indefinite" keyTimes="0;0.333;0.667;1" calcmod="spline" keySplines="0.2 0 0.2 1;0.2 0 0.2 1;0.2 0 0.2 1" begin="0s" values="M0 0L 0 ${height - 80}Q 213.5 ${height - 40} 427 ${height - 70}T ${width} ${height - 45}L ${width} 0 Z;M0 0L 0 ${height - 55}Q 213.5 ${height - 40} 427 ${height - 60}T ${width} ${height - 70}L ${width} 0 Z;M0 0L 0 ${height - 35}Q 213.5 ${height - 65} 427 ${height - 35}T ${width} ${height - 70}L ${width} 0 Z;M0 0L 0 ${height - 80}Q 213.5 ${height - 40} 427 ${height - 70}T ${width} ${height - 45}L ${width} 0 Z"></animate></path><path d="" fill="${color}" opacity="0.4" ${reversal}><animate attributeName="d" dur="20s" repeatCount="indefinite" keyTimes="0;0.333;0.667;1" calcmod="spline" keySplines="0.2 0 0.2 1;0.2 0 0.2 1;0.2 0 0.2 1" begin="-10s" values="M0 0L 0 ${height - 65}Q 213.5 ${height - 20} 427 ${height - 50}T ${width} ${height - 40}L ${width} 0 Z;M0 0L 0 ${height - 50}Q 213.5 ${height - 80} 427 ${height - 80}T ${width} ${height - 60}L ${width} 0 Z;M0 0L 0 ${height - 55}Q 213.5 ${height - 75} 427 ${height - 50}T ${width} ${height - 35}L ${width} 0 Z;M0 0L 0 ${height - 65}Q 213.5 ${height - 20} 427 ${height - 50}T ${width} ${height - 40}L ${width} 0 Z"></animate></path></g>`;
  }
}

const VENOM_PATHS = [
  `M52.8,-67C68,-61.6,79.7,-45.6,82.5,-28.7C85.4,-11.8,79.5,6,71.4,20.8C63.2,35.5,53,47.1,40.7,53.3C28.5,59.4,14.2,60,-2.1,63C-18.5,65.9,-37,71.2,-52.3,66C-67.6,60.9,-79.7,45.4,-81.5,29C-83.2,12.7,-74.6,-4.4,-68.7,-22.2C-62.8,-40.1,-59.5,-58.7,-48.4,-65.4C-37.4,-72.2,-18.7,-67.1,0,-67.1C18.8,-67.2,37.6,-72.4,52.8,-67Z`,
  `M42.3,-55.2C55.2,-48.7,66.6,-37,69.3,-23.7C72,-10.4,66,4.6,58.3,16.1C50.6,27.6,41.2,35.6,31.1,43.9C21.1,52.1,10.6,60.6,-1.3,62.5C-13.2,64.3,-26.4,59.4,-37.6,51.5C-48.8,43.6,-57.9,32.7,-61,20.5C-64.1,8.3,-61.1,-5.3,-57.9,-19.9C-54.7,-34.6,-51.3,-50.3,-41.6,-57.8C-32,-65.3,-16,-64.7,-0.7,-63.7C14.6,-62.8,29.3,-61.6,42.3,-55.2Z`,
  `M49.2,-63.6C62.2,-58.3,70.1,-41.8,74.6,-24.9C79.1,-8.1,80.3,9.2,76.5,26.2C72.8,43.2,64.2,59.9,50.7,68.4C37.1,76.9,18.5,77.2,2.3,74.1C-13.9,70.9,-27.9,64.2,-41.2,55.6C-54.6,47.1,-67.4,36.6,-74.5,22.4C-81.7,8.2,-83.2,-9.7,-74.7,-20.8C-66.3,-31.9,-47.9,-36.3,-33.8,-41.2C-19.7,-46.2,-9.8,-51.8,4.1,-57.5C18.1,-63.1,36.2,-68.9,49.2,-63.6Z`,
];

export class Venom extends AnimationModel {
  content(): string {
    return `<g transform="translate(${this.width / 2}, ${this.height / 2})"><path id="myPath" fill="${this.color}" d="${VENOM_PATHS[0]}" ${this.reversal}><animate attributeName="d" dur="10s" values="${VENOM_PATHS.join("; ")}; ${VENOM_PATHS[0]}" repeatCount="indefinite"></animate></path></g>`;
  }
}

export class Blur extends AnimationModel {
  content(): string {
    const circles = [
      { radius: this.height * 0.25, rangeX: 0, rangeY: 0, duration: 10, opacity: 0.2, delay: 0 },
      { radius: this.height * 0.3, rangeX: 5, rangeY: 0, duration: 30, opacity: 0.3, delay: 1 },
      { radius: this.height * 0.28, rangeX: -10, rangeY: 0, duration: 15, opacity: 0.15, delay: 2 },
    ];

    const shapes = circles
      .map(
        ({ radius, rangeX, rangeY, duration, opacity, delay }) =>
          `<circle cx="${50 - rangeX}%" cy="${50 - rangeY}%" r="${radius}" fill="${this.color}" opacity="${opacity}" filter="url(#blurFilter)" ${this.reversal}><animate attributeName="cx" values="${50 - rangeX}%;${50}%;${50 + rangeX}%;${50}%;${50 - rangeX}%" dur="${duration}s" begin="${delay}s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1" /><animate attributeName="cy" values="${50 - rangeY}%;${50}%;${50 + rangeY}%;${50}%;${50 - rangeY}%" dur="${duration * 1.2}s" begin="${delay}s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1; 0.4 0 0.6 1" /></circle>`,
      )
      .join("");

    return `<defs><filter id="blurFilter"><feGaussianBlur stdDeviation="12" /></filter></defs>${shapes}`;
  }
}

export class Pulse extends AnimationModel {
  content(): string {
    const size = Math.max(18, this.height * 0.16);
    const glow = Math.max(30, this.height * 0.28);
    const centerX = this.width / 2;
    const centerY = this.height / 2;

    return `<g ${this.reversal}><g transform="translate(${centerX} ${centerY})"><circle cx="0" cy="0" r="${glow}" fill="${this.color}" opacity="0.08"><animate attributeName="r" values="${glow * 0.85};${glow * 1.1};${glow * 0.85}" dur="4.5s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.05;0.12;0.05" dur="4.5s" repeatCount="indefinite" /></circle><circle cx="0" cy="0" r="${size}" fill="${this.color}" opacity="0.28"><animateTransform attributeName="transform" type="scale" values="1;1.2;1" dur="4.5s" repeatCount="indefinite" /></circle><circle cx="0" cy="0" r="${size * 0.4}" fill="#ffffff" opacity="0.45"><animate attributeName="opacity" values="0.28;0.55;0.28" dur="4.5s" repeatCount="indefinite" /></circle></g></g>`;
  }
}

export class Checkered extends AnimationModel {
  private cell(
    x: number,
    y: number,
    size: number,
    fill: string,
    opacity: number,
    delay: number,
  ): string {
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${fill}" opacity="${opacity}"><animate attributeName="opacity" values="${opacity * 0.7};${opacity};${opacity * 1.15};${opacity};${opacity * 0.7}" keyTimes="0;0.2;0.5;0.8;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1" calcMode="spline" dur="16s" begin="${delay}s" repeatCount="indefinite" /></rect>`;
  }

  content(): string {
    const tile = Math.max(28, Math.round(this.height * 0.2));
    const cell = tile / 2;
    const backgroundFill = this.gradient
      ? "url(#checkeredLinear)"
      : String(this.color);
    const cells = [
      this.cell(0, 0, cell, "#ffffff", 0.06, 0),
      this.cell(cell, 0, cell, "#000000", 0.05, 2),
      this.cell(0, cell, cell, "#000000", 0.05, 4),
      this.cell(cell, cell, cell, "#ffffff", 0.06, 6),
    ];
    const stops = this.gradient
      ? Object.entries(this.gradient)
          .sort(([left], [right]) => Number(left) - Number(right))
          .map(
            ([offset, value]) =>
              `<stop offset="${offset}%" stop-color="#${value}"/>`,
          )
          .join("")
      : "";
    const gradient = this.gradient
      ? `<linearGradient id="checkeredLinear" x1="0%" y1="0%" x2="100%" y2="0%" gradientUnits="userSpaceOnUse">${stops}</linearGradient>`
      : "";

    return `<defs>${gradient}<pattern id="checkeredPattern" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><rect width="${tile}" height="${tile}" fill="none" shape-rendering="crispEdges" />${cells.join("")}</pattern></defs><g ${this.reversal}><rect width="100%" height="100%" fill="${backgroundFill}" /><rect width="100%" height="100%" fill="url(#checkeredPattern)" /></g>`;
  }
}
