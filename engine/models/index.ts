import { CapsuleModel } from "../model.js";
import {
  Blur,
  Checkered,
  Pulse,
  Venom,
  Waving,
} from "./animated-shapes.js";
import {
  Cylinder,
  Egg,
  Rect,
  Rounded,
  Shark,
  Slice,
  Soft,
  Speech,
  Transparent,
  Wave,
} from "./shapes.js";

type ModelConstructor = new (params: Record<string, string | string[] | undefined>) => CapsuleModel;

export const MODELS: Record<string, ModelConstructor> = {
  cylinder: Cylinder,
  egg: Egg,
  rect: Rect,
  rounded: Rounded,
  shark: Shark,
  slice: Slice,
  soft: Soft,
  wave: Wave,
  transparent: Transparent,
  speech: Speech,
  venom: Venom,
  waving: Waving,
  blur: Blur,
  pulse: Pulse,
  checkered: Checkered,
};

export const MODEL_TYPES = Object.keys(MODELS);
