import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { handleNodeRequest } from "../server/handler";

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  server = createServer((request, response) => {
    void handleNodeRequest(request, response);
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

describe("API handler", () => {
  it("renders SVG with long-lived caching for deterministic colors", async () => {
    const response = await fetch(
      `${baseUrl}/api?type=rect&height=200&color=AABBCC&text=Hello`,
    );
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "image/svg+xml; charset=utf-8",
    );
    expect(response.headers.get("cache-control")).toContain("s-maxage=86400");
    expect(body).toContain("<svg");
    expect(body).toContain('fill="#AABBCC"');
    expect(body).toContain("Hello");
  });

  it("does not cache random colors", async () => {
    const response = await fetch(
      `${baseUrl}/api?type=rect&height=200&color=gradient&text=Hello`,
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await response.text();
  });

  it("returns the live invalid-type response", async () => {
    const response = await fetch(`${baseUrl}/api?type=invalid`);
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "text/html; charset=utf-8",
    );
    expect(body).toBe("The value of 'type=' is invalid.");
  });

  it("publishes generator options", async () => {
    const response = await fetch(`${baseUrl}/api/options`);
    const body = (await response.json()) as {
      types: string[];
      animations: string[];
      colorPresets: string[];
    };

    expect(response.status).toBe(200);
    expect(body.types).toHaveLength(15);
    expect(body.types).toContain("waving");
    expect(body.animations).toContain("twinkling");
    expect(body.colorPresets).toEqual([
      "gradient",
      "auto",
      "timeAuto",
      "timeGradient",
    ]);
  });

  it("reports health", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = (await response.json()) as {
      status: string;
      service: string;
      version: string;
    };

    expect(response.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.service).toBe("capsule-render");
    expect(body.version).toBe("1.0.0");
  });

  it("answers CORS preflight and rejects unsupported methods", async () => {
    const preflight = await fetch(`${baseUrl}/api`, { method: "OPTIONS" });
    const post = await fetch(`${baseUrl}/api`, { method: "POST" });

    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe("*");
    expect(post.status).toBe(405);
    expect(post.headers.get("allow")).toBe("GET, HEAD, OPTIONS");
  });

  it("supports HEAD requests", async () => {
    const response = await fetch(`${baseUrl}/api?type=rect&color=AABBCC`, {
      method: "HEAD",
    });
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(Number(response.headers.get("content-length"))).toBeGreaterThan(0);
    expect(body).toBe("");
  });

  it("returns 304 for a matching ETag on deterministic renders", async () => {
    const first = await fetch(`${baseUrl}/api?type=rect&color=AABBCC`);
    const etag = first.headers.get("etag");
    await first.text();

    expect(etag).toBeTruthy();

    const second = await fetch(`${baseUrl}/api?type=rect&color=AABBCC`, {
      headers: { "If-None-Match": etag ?? "" },
    });

    expect(second.status).toBe(304);
    expect(await second.text()).toBe("");
  });

  it("returns JSON for unknown API paths", async () => {
    const response = await fetch(`${baseUrl}/api/unknown`);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not Found" });
  });
});
