import gradients from "./data/gradients.json" with { type: "json" };
import palette from "./data/palette.json" with { type: "json" };
import themes from "./data/themes.json" with { type: "json" };
import type { ColorEntry, ThemeEntry } from "./types.js";
import { DEFAULT_COLOR } from "./types.js";

const PALETTE = palette as ColorEntry[];
const GRADIENTS = gradients as ColorEntry[];
const THEMES = themes as Record<string, ThemeEntry>;

const BUILD_DATE = new Date("Wed Jul 22 2020 17:00:00");

export const COLOR_PRESETS = [
  "gradient",
  "auto",
  "timeAuto",
  "timeGradient",
] as const;

export type ColorPreset = (typeof COLOR_PRESETS)[number];

export function isGradientColor(
  color: unknown,
): color is Record<string, string> {
  return typeof color === "object" && color !== null;
}

export function normalizeHex(value: string, fallback = DEFAULT_COLOR): string {
  const stripped = value.trim().replace(/^#/, "");
  return /^(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(
    stripped,
  )
    ? stripped
    : fallback;
}

export function generateRandomColor(): string {
  const letters = "0123456789ABCDEF";
  let color = "#";

  for (let index = 0; index < 6; index += 1) {
    color += letters[Math.floor(Math.random() * 16)];
  }

  return color;
}

function selectCustom(
  list: ColorEntry[],
  fontColor: string | undefined,
  customColorList: string,
) {
  const indices = customColorList
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "" && !Number.isNaN(Number(item)))
    .map(Number)
    .filter((index) => index >= 0 && index < list.length);

  const selected = indices[Math.floor(Math.random() * indices.length)];
  const entry = list[selected < list.length ? selected : 0];

  return [entry.color, fontColor ? fontColor : entry.text, entry.textBg] as const;
}

export function generateAutoColor(
  fontColor: string | undefined,
  customColorList = "",
) {
  if (customColorList !== "") {
    return selectCustom(PALETTE, fontColor, customColorList);
  }

  const entry = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  return [entry.color, fontColor ? fontColor : entry.text, entry.textBg] as const;
}

export function generateAutoGradient(
  fontColor: string | undefined,
  customColorList = "",
) {
  if (customColorList !== "") {
    return selectCustom(GRADIENTS, fontColor, customColorList);
  }

  const entry = GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)];
  return [entry.color, fontColor ? fontColor : entry.text, entry.textBg] as const;
}

function colorByTime(list: ColorEntry[], fontColor?: string) {
  const now = new Date();
  now.setSeconds(0);
  now.setMilliseconds(0);

  let minutes = Math.abs(now.getTime() - BUILD_DATE.getTime()) / 60_000;
  if (minutes >= list.length) minutes %= list.length;

  const entry = list[Math.floor(minutes)];
  return [entry.color, fontColor ? fontColor : entry.text, entry.textBg] as const;
}

export function generateAutoByTime(queryColor: string, fontColor?: string) {
  return queryColor === "timeAuto"
    ? colorByTime(PALETTE, fontColor)
    : colorByTime(GRADIENTS, fontColor);
}

export function hasTheme(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(THEMES, name);
}

export function getTheme(name: string): ThemeEntry {
  return THEMES[name];
}

export function checkCustomColor(
  color: string,
): string | Record<string, string> {
  if (!color.includes(",")) return color;

  const stops: Record<string, string> = {};

  for (const entry of color.split(",")) {
    const separator = entry.indexOf(":");
    if (separator <= 0) continue;

    const key = entry.slice(0, separator).trim();
    const value = entry.slice(separator + 1).trim();
    if (key !== "" && value !== "") stops[key] = value;
  }

  return stops;
}

export function parseColor(color: string | Record<string, string>): string {
  if (isGradientColor(color)) return "url(#linear)";
  if (color === "random") return generateRandomColor();
  if (color) return `#${normalizeHex(color)}`;
  return `#${DEFAULT_COLOR}`;
}

export function safeFontFamily(value: string | undefined): string {
  if (!value) return "";
  return value.replace(/[<>&;{}]/g, "").trim();
}
