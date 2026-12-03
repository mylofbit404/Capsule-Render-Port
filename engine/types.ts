export type QueryValue = string | string[] | undefined;

export type Query = Record<string, QueryValue>;

export interface ColorEntry {
  idx?: number;
  color: string | Record<string, string>;
  text: string;
  textBg: string;
}

export interface ThemeEntry {
  color: string;
  text: string;
  textBg: string;
}

export type Section = "header" | "footer";

export const DEFAULT_FONT_FAMILY =
  "-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif,Apple Color Emoji,Segoe UI Emoji";

export const DEFAULT_COLOR = "B897FF";
