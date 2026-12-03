import {
  checkCustomColor,
  generateAutoByTime,
  generateAutoColor,
  generateAutoGradient,
  getTheme,
  hasTheme,
  isGradientColor,
  normalizeHex,
  parseColor,
  safeFontFamily,
} from "./colors.js";
import { numberList, numberOr, queryText, queryValue } from "./query.js";
import { buildStyle } from "./style.js";
import { buildDesc, buildText, buildTextBackground } from "./text.js";
import type { Query, Section } from "./types.js";
import { DEFAULT_COLOR, DEFAULT_FONT_FAMILY } from "./types.js";
import { escapeAttribute } from "./xml.js";

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

export abstract class CapsuleModel {
  readonly width = 854;
  readonly height: number;

  readonly type: string;
  readonly section: Section;
  readonly reversal: string;
  readonly animation: string;
  readonly rotate: number;

  readonly color: string;
  protected readonly gradient?: Record<string, string>;
  readonly customColorList: string;
  readonly theme: string;

  readonly text: string;
  readonly textBg: boolean;
  readonly textBgColor: string;

  readonly desc: string;
  readonly descSize: number;
  readonly descAlign: number;
  readonly descAlignY: number;
  readonly descColor: string;

  readonly fontSize: number;
  readonly fontColor: string;
  readonly fontFamily: string;
  readonly fontAlign: number[];
  readonly fontAlignY: number[];
  readonly stroke: string;
  readonly strokeWidth: number;

  constructor(params: Query) {
    this.type = queryText(params.type, "wave");
    this.section = queryValue(params.section) === "footer" ? "footer" : "header";
    this.height = clamp(numberOr(params.height, 120), 1, 100_000);
    this.text = queryText(params.text);
    this.desc = queryText(params.desc);
    this.textBg = queryValue(params.textBg) === "true";
    this.fontSize = clamp(numberOr(params.fontSize, 70), 1, 10_000);
    this.fontFamily =
      safeFontFamily(queryText(params.fontFamily)) || DEFAULT_FONT_FAMILY;
    this.fontAlign = numberList(params.fontAlign);
    this.fontAlignY = numberList(params.fontAlignY);
    this.stroke =
      queryText(params.stroke) ||
      (queryValue(params.strokeWidth) ? "B897FF" : "none");
    this.strokeWidth = clamp(
      Number(queryValue(params.strokeWidth)) ||
        (queryValue(params.stroke) === "none" ? 0 : 1),
      0,
      1_000,
    );
    this.descSize = clamp(numberOr(params.descSize, 20), 1, 10_000);
    this.descAlign = numberOr(params.descAlign, 50);
    this.descAlignY = numberOr(params.descAlignY, 60);
    this.animation = queryText(params.animation) || "fadeIn";
    this.reversal =
      queryValue(params.reversal) === "true"
        ? `transform="scale (-1, 1)" transform-origin="center"`
        : "";
    this.rotate = numberOr(params.rotate, 0);
    this.customColorList = queryText(params.customColorList);
    this.theme = queryText(params.theme) || "none";
    this.type = queryText(params.type, "wave");

    let color: string | Record<string, string> =
      queryText(params.color) || DEFAULT_COLOR;
    let fontColor: string | undefined = queryValue(params.fontColor);
    let textBgColor = queryText(params.textBgColor) || "000000";
    let descColor = "000000";
    let themeApplied = false;

    if (this.theme !== "none" && hasTheme(this.theme)) {
      const theme = getTheme(this.theme);
      color = theme.color;
      fontColor = theme.text;
      textBgColor = theme.textBg;
      descColor = theme.textBg;
      themeApplied = true;
    } else if (color === "auto") {
      const [resolvedColor, resolvedFont, resolvedBg] = generateAutoColor(
        fontColor,
        this.customColorList,
      );
      color = resolvedColor;
      fontColor = resolvedFont;
      textBgColor = resolvedBg;
    } else if (color === "gradient") {
      const [resolvedColor, resolvedFont, resolvedBg] = generateAutoGradient(
        fontColor,
        this.customColorList,
      );
      color = resolvedColor;
      fontColor = resolvedFont;
      textBgColor = resolvedBg;
    } else if (color === "timeAuto" || color === "timeGradient") {
      const [resolvedColor, resolvedFont, resolvedBg] = generateAutoByTime(
        color,
        fontColor,
      );
      color = resolvedColor;
      fontColor = resolvedFont;
      textBgColor = resolvedBg;
    } else {
      color = checkCustomColor(color);
    }

    this.fontColor = fontColor === undefined ? "000000" : fontColor;
    this.descColor = themeApplied ? descColor : this.fontColor;
    this.textBgColor = textBgColor;

    if (isGradientColor(color)) {
      this.gradient = color;
    }

    this.color = parseColor(color);
  }

  protected drawGradient(): string {
    if (!this.gradient) return "";

    const stops = Object.entries(this.gradient)
      .map(([offset, value]) => {
        const safeOffset = escapeAttribute(String(offset).replace(/%$/, ""));
        return `<stop offset="${safeOffset}%" stop-color="#${normalizeHex(String(value))}"/>`;
      })
      .join("");

    return `<defs><linearGradient id="linear" x1="0%" y1="0%" x2="100%" y2="0%">${stops}</linearGradient></defs>`;
  }

  protected drawText(): string {
    const background = this.textBg
      ? buildTextBackground(
          this.textBgColor,
          this.fontAlign,
          this.fontAlignY,
          this.fontSize,
          this.text,
        )
      : "";

    const text = buildText({
      text: this.text,
      fontColor: this.fontColor,
      fontAlign: this.fontAlign,
      fontAlignY: this.fontAlignY,
      stroke: this.stroke,
      strokeWidth: this.strokeWidth,
    });

    return `${background}${text}`;
  }

  protected drawDesc(): string {
    return buildDesc({
      desc: this.desc,
      descColor: this.descColor,
      descAlign: this.descAlign,
      descAlignY: this.descAlignY,
    });
  }

  protected drawStyle(): string {
    return buildStyle({
      section: this.section,
      fontSize: this.fontSize,
      descSize: this.descSize,
      rotate: this.rotate,
      fontFamily: this.fontFamily,
      animation: this.animation,
    });
  }

  abstract content(): string;

  abstract render(): string;
}
