import { describe, expect, it } from "vitest";
import { InvalidTypeError, MODEL_TYPES, renderSvg } from "../engine";

describe("renderSvg", () => {
  it("renders every supported type", () => {
    expect(MODEL_TYPES).toHaveLength(15);

    for (const type of MODEL_TYPES) {
      const svg = renderSvg({
        type,
        height: "200",
        color: "AABBCC",
        text: type,
      });

      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg).toContain('height="200"');
      expect(svg).toContain(`>${type}</text>`);
    }
  });

  it("uses the live defaults for height and font size", () => {
    const svg = renderSvg({ text: "Hi" });

    expect(svg).toContain('height="120"');
    expect(svg).toContain("font-size: 70px");
    expect(svg).toContain("font-size: 20px");
  });

  it("applies theme colors to the shape, text, and description", () => {
    const svg = renderSvg({
      type: "rect",
      theme: "radical",
      text: "Hi",
      desc: "Desc",
      textBg: "true",
    });

    expect(svg).toContain('fill="#141321"');
    expect(svg).toContain("fill:#d83a7c;");
    expect(svg).toContain("fill:#a9fef7;");
  });

  it("keeps an explicitly empty font color empty", () => {
    const svg = renderSvg({ type: "rect", text: "Hi", fontColor: "" });

    expect(svg).toContain("fill:#;");
    expect(svg).not.toContain("fill:#000000");
  });

  it("positions multiline text per line", () => {
    const svg = renderSvg({
      type: "rect",
      text: "One-nl-Two",
      fontAlign: "10,80",
      fontAlignY: "30,70",
    });

    expect(svg).toContain('x="10%"');
    expect(svg).toContain('x="80%"');
    expect(svg).toContain('dy="40%"');
  });

  it("escapes XML in text and descriptions", () => {
    const svg = renderSvg({
      type: "rect",
      text: "<b>Hi</b>",
      desc: "R&D",
    });

    expect(svg).toContain("&lt;b&gt;Hi&lt;/b&gt;");
    expect(svg).toContain("R&amp;D");
    expect(svg).not.toContain("<b>Hi</b>");
  });

  it("builds gradients and references them from the shape", () => {
    const svg = renderSvg({
      type: "rect",
      color: "0:FF0000,100:0000FF",
      text: "Hi",
    });

    expect(svg).toContain('fill="url(#linear)"');
    expect(svg).toContain('stop offset="0%" stop-color="#FF0000"');
    expect(svg).toContain('stop offset="100%" stop-color="#0000FF"');
  });

  it("draws stroke only when a stroke width is active", () => {
    const stroked = renderSvg({
      type: "rect",
      text: "Hi",
      strokeWidth: "2",
    });
    const unstroked = renderSvg({
      type: "rect",
      text: "Hi",
      stroke: "none",
      strokeWidth: "3",
    });

    expect(stroked).toContain('stroke="#B897FF" stroke-width="2"');
    expect(stroked).toContain("paint-order:stroke fill;");
    expect(unstroked).toContain('stroke="#none" stroke-width="3"');
    expect(unstroked).not.toContain("paint-order");
  });

  it("applies the wave benchmark offset", () => {
    const svg = renderSvg({ type: "wave", height: "300" });

    expect(svg).toContain("T 0 250");
    expect(svg).toContain("T 440 240");
  });

  it("applies footer rotation and the text background", () => {
    const svg = renderSvg({
      type: "rect",
      section: "footer",
      textBg: "true",
      textBgColor: "FF00FF",
      text: "Hi",
      fontSize: "50",
    });

    expect(svg).toContain("path { transform: rotate(180deg);");
    expect(svg).toContain('fill="#FF00FF"');
    expect(svg).toContain('height="90"');
    expect(svg).toContain('width="90"');
  });

  it("rejects unknown types", () => {
    expect(() => renderSvg({ type: "does-not-exist" })).toThrow(
      InvalidTypeError,
    );
    expect(() => renderSvg({ type: "does-not-exist" })).toThrow(
      "The value of 'type=' is invalid.",
    );
  });
});
