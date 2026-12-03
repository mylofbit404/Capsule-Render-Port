import { normalizeHex } from "./colors.js";
import { escapeText, stripControlCharacters } from "./xml.js";

interface TextOptions {
  text: string;
  fontColor: string;
  fontAlign: number[];
  fontAlignY: number[];
  stroke: string;
  strokeWidth: number;
}

interface DescOptions {
  desc: string;
  descColor: string;
  descAlign: number;
  descAlignY: number;
}

function fontHex(value: string): string {
  if (value === "") return "";
  return normalizeHex(value, "000000");
}

export function buildText({
  text,
  fontColor,
  fontAlign,
  fontAlignY,
  stroke,
  strokeWidth,
}: TextOptions): string {
  if (!text) return "";

  const lines = text.split("-nl-").map((line) => escapeText(stripControlCharacters(line)));
  const fill = fontHex(fontColor);
  const strokeColor = stroke === "none" ? "none" : normalizeHex(stroke);
  const hasStroke = strokeWidth > 0 && stroke !== "none";
  const paintOrder = hasStroke ? "paint-order:stroke fill;" : "";
  const style = `fill:#${fill};${paintOrder}`;
  const alignX = lines.map((_, index) => fontAlign[index] ?? undefined);
  const alignY = lines.map((_, index) => fontAlignY[index] ?? undefined);

  if (lines.length > 1) {
    const spans = lines
      .map((line, index) => {
        const x = alignX[index] || alignX[0];
        const dy =
          index === 0
            ? "0"
            : alignY[index]
              ? `${alignY[index] - (alignY[index - 1] ?? 0)}%`
              : "1.2em";

        return `<tspan x="${x}%" dy="${dy}">${line}</tspan>`;
      })
      .join("");

    return `<text text-anchor="middle" dominant-baseline="middle" x="50%" y="${alignY[0]}%" class="text" style="${style}" stroke="#${strokeColor}" stroke-width="${strokeWidth}">${spans}</text>`;
  }

  return `<text text-anchor="middle" dominant-baseline="middle" x="${alignX[0]}%" y="${alignY[0]}%" class="text" style="${style}" stroke="#${strokeColor}" stroke-width="${strokeWidth}">${lines[0]}</text>`;
}

export function buildDesc({
  desc,
  descColor,
  descAlign,
  descAlignY,
}: DescOptions): string {
  if (!desc) return "";

  const lines = desc
    .split("-nl-")
    .map((line) => escapeText(stripControlCharacters(line)));
  const fill = fontHex(descColor);

  if (lines.length > 1) {
    const spans = lines
      .map(
        (line, index) =>
          `<tspan x="${descAlign}%" dy="${index === 0 ? 0 : "1em"}">${line}</tspan>`,
      )
      .join("");

    return `<text text-anchor="middle" dominant-baseline="middle" x="${descAlign}%" y="${descAlignY}%" class="desc" style="fill:#${fill};">${spans}</text>`;
  }

  return `<text text-anchor="middle" dominant-baseline="middle" x="${descAlign}%" y="${descAlignY}%" class="desc" style="fill:#${fill};">${lines[0]}</text>`;
}

export function buildTextBackground(
  textBgColor: string,
  posX: number[],
  posY: number[],
  fontSize: number,
  text: string,
): string {
  const lines = text.split("-nl-");
  const height = fontSize + 40;
  const width = lines[0].length * fontSize * 0.5 + 40;
  const fill = normalizeHex(textBgColor, "000000");

  return `<rect fill="#${fill}" height="${height}" width="${width}" x="${posX[0]}%" y="${posY[0]}%" transform="translate(-${width / 2}, -${height / 2})" rx="25" ry="25" />`;
}
