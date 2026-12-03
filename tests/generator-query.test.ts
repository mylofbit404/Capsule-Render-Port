import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_QUERY } from "../src/generator/config";
import {
  createCopyableOutputs,
  createPublicImageUrl,
  createQueryString,
} from "../src/generator/query";

describe("generator query", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates a stable explicit color for random presets", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    for (const color of [
      "gradient",
      "auto",
      "random",
      "timeAuto",
      "timeGradient",
    ]) {
      const queryString = createQueryString({
        ...DEFAULT_QUERY,
        color,
      });

      expect(queryString).toContain("color=");
      expect(queryString).not.toContain(`color=${color}`);
      expect(queryString).not.toContain("color=random");
    }
  });

  it("omits empty optional values and keeps boolean false flags", () => {
    const queryString = createQueryString(DEFAULT_QUERY);

    expect(queryString).not.toContain("fontColor");
    expect(queryString).toContain("reversal=false");
    expect(queryString).toContain("textBg=false");
    expect(queryString).not.toContain("fontColor=");
  });

  it("builds a public image URL on the current origin", () => {
    const queryString = createQueryString(DEFAULT_QUERY);

    expect(createPublicImageUrl(queryString, "https://example.com/")).toBe(
      `https://example.com/api?${queryString}`,
    );
    expect(createPublicImageUrl("", "https://example.com/")).toBe(
      "https://example.com/api",
    );
  });

  it("builds copyable URL, Markdown, and HTML outputs", () => {
    const outputs = createCopyableOutputs(
      "https://example.com/api?type=rect&text=A&B",
    );

    expect(outputs.url).toBe("https://example.com/api?type=rect&text=A&B");
    expect(outputs.markdown).toBe(
      "![Capsule Render](https://example.com/api?type=rect&text=A&B)",
    );
    expect(outputs.html).toBe(
      '<img src="https://example.com/api?type=rect&amp;text=A&amp;B" alt="Capsule Render" />',
    );
  });
});
