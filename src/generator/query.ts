import type { ColorEntry } from "../../engine/types";
import { generateAutoByTime } from "../../engine/colors";
import gradients from "../../engine/data/gradients.json" with { type: "json" };
import palette from "../../engine/data/palette.json" with { type: "json" };
import type { GeneratorQuery } from "./types";

const GRADIENTS = gradients as ColorEntry[];
const PALETTE = palette as ColorEntry[];
const STABLE_COLOR_PRESETS = new Set([
  "auto",
  "gradient",
  "random",
  "timeAuto",
  "timeGradient",
]);

type Gradient = string | Record<string, string>;

function randomFrom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomHex(): string {
  const letters = "0123456789ABCDEF";
  let color = "";

  for (let index = 0; index < 6; index += 1) {
    color += letters[Math.floor(Math.random() * 16)];
  }

  return color;
}

function gradientToString(color: Gradient): string {
  if (typeof color === "string") return color;

  return Object.entries(color)
    .map(([offset, value]) => `${offset}:${value}`)
    .join(",");
}

function stableColorValue(value: string): string {
  const normalized = value.trim();

  if (!STABLE_COLOR_PRESETS.has(normalized)) return value;

  switch (normalized) {
    case "gradient":
      return gradientToString(randomFrom(GRADIENTS).color);
    case "auto":
      return randomFrom(PALETTE).color as string;
    case "random":
      return randomHex();
    case "timeAuto":
      return gradientToString(generateAutoByTime("timeAuto")[0]);
    case "timeGradient":
      return gradientToString(generateAutoByTime("timeGradient")[0]);
    default:
      return value;
  }
}

export function createQueryString(query: GeneratorQuery): string {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === "") return;

    const rawValue = String(value);
    const normalizedValue =
      key === "color" ? stableColorValue(rawValue) : rawValue;

    if (normalizedValue === "") return;
    params.set(key, normalizedValue);
  });

  return params.toString();
}

export function createPublicImageUrl(
  queryString: string,
  origin: string,
): string {
  const base = origin.replace(/\/+$/, "");
  return queryString ? `${base}/api?${queryString}` : `${base}/api`;
}

export type CopyFormat = "url" | "markdown" | "html";

export interface CopyableOutputs {
  url: string;
  markdown: string;
  html: string;
}

function escapeHtmlAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function createCopyableOutputs(publicUrl: string): CopyableOutputs {
  const escapedUrl = escapeHtmlAttribute(publicUrl);

  return {
    url: publicUrl,
    markdown: `![Capsule Render](${publicUrl})`,
    html: `<img src="${escapedUrl}" alt="Capsule Render" />`,
  };
}
