import { ANIMATION_NAMES } from "./style.js";
import { COLOR_PRESETS } from "./colors.js";
import { MODEL_TYPES, MODELS } from "./models/index.js";
import { normalizeType, queryValue } from "./query.js";
import type { Query } from "./types.js";

export class InvalidTypeError extends Error {
  constructor() {
    super("The value of 'type=' is invalid.");
    this.name = "InvalidTypeError";
  }
}

export function renderSvg(params: Query): string {
  const type = normalizeType(queryValue(params.type) || "wave");

  if (!Object.prototype.hasOwnProperty.call(MODELS, type)) {
    throw new InvalidTypeError();
  }

  const Model = MODELS[type];
  return new Model(params).render();
}

export function getGeneratorOptions() {
  return {
    types: [...MODEL_TYPES],
    animations: [...ANIMATION_NAMES],
    colorPresets: [...COLOR_PRESETS],
  };
}

export { COLOR_PRESETS, ANIMATION_NAMES, MODEL_TYPES };
