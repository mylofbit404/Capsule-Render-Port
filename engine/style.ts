export const ANIMATION_NAMES = [
  "fadeIn",
  "scaleIn",
  "blink",
  "blinking",
  "twinkling",
] as const;

export type AnimationName = (typeof ANIMATION_NAMES)[number];

interface StyleOptions {
  section: "header" | "footer";
  fontSize: number;
  descSize: number;
  rotate: number;
  fontFamily: string;
  animation: string;
}

export function buildStyle({
  section,
  fontSize,
  descSize,
  rotate,
  fontFamily,
  animation,
}: StyleOptions): string {
  const rules: string[] = [
    `.text { font-size: ${fontSize}px; font-weight: 700; font-family: ${fontFamily}; }`,
    `.desc { font-size: ${descSize}px; font-weight: 500; font-family: ${fontFamily}; }`,
  ];

  if (rotate !== 0) {
    rules.push(
      `.text, .desc { transform-origin: center center; transform: rotate(${rotate}deg); }`,
    );
  }

  if (section === "footer") {
    rules.push("path { transform: rotate(180deg); transform-origin: 50% 50%; }");
  }

  rules.push(buildAnimation(animation));

  return `<style>${rules.join(" ")}</style>`;
}

export function buildAnimation(animation: string): string {
  switch (animation) {
    case "fadeIn":
      return [
        ".text, .desc { animation: fadeIn 1.2s ease-in-out forwards; }",
        "@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }",
      ].join(" ");
    case "scaleIn":
      return [
        ".text, .desc { animation: scaleIn .8s ease-in-out forwards; transform-origin: center; }",
        "@keyframes scaleIn { from { transform: scale(0); } to { transform: scale(1); } }",
      ].join(" ");
    case "blinking":
      return [
        ".text, .desc { animation: blinking 1.6s step-start 0s infinite; }",
        "@keyframes blinking { 20% { opacity: 1; } 50% { opacity: 0; } 80% { opacity: 1; } }",
      ].join(" ");
    case "blink":
      return [
        ".text, .desc { animation: blink .6s step-start 0s backwards; }",
        "@keyframes blink { 10% { opacity: 1; } 25% { opacity: 0; } 40% { opacity: 1; } 55% { opacity: 0; } 70% { opacity: 0; } 80% { opacity: 1; } }",
      ].join(" ");
    case "twinkling":
      return [
        ".text, .desc { animation: twinkling 4s ease-in-out infinite; }",
        "@keyframes twinkling { 40% { opacity: 1; } 50% { opacity: 0.5; } 60% { opacity: 1; } 70% { opacity: 0.5; } 80% { opacity: 1; } }",
      ].join(" ");
    default:
      return "";
  }
}
