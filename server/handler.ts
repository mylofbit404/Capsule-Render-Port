import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import {
  getGeneratorOptions,
  InvalidTypeError,
  renderSvg,
} from "../engine/index.js";
import { readQuery } from "../engine/query.js";
import type { Query } from "../engine/types.js";

const SERVICE_NAME = "capsule-render";
const VERSION = "1.0.0";

function cacheControl(query: Query): string {
  const color = String(query.color ?? "");

  if (
    color === "random" ||
    color === "auto" ||
    color === "gradient"
  ) {
    return "no-store";
  }

  if (color === "timeAuto" || color === "timeGradient") {
    return "public, max-age=0, s-maxage=30, stale-while-revalidate=60";
  }

  return "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
}

function baseHeaders(contentType: string, cache: string): Record<string, string> {
  return {
    "Content-Type": contentType,
    "Cache-Control": cache,
    "X-Content-Type-Options": "nosniff",
    "Access-Control-Allow-Origin": "*",
  };
}

function send(
  req: IncomingMessage,
  res: ServerResponse,
  status: number,
  contentType: string,
  body: string,
  cache: string,
  extraHeaders: Record<string, string> = {},
): void {
  const buffer = Buffer.from(body, "utf8");
  const etag = `"${createHash("sha1").update(buffer).digest("hex")}"`;
  const immutable = cache.includes("immutable") || cache.includes("s-maxage=86400");

  if (immutable) {
    const requested = req.headers["if-none-match"];
    if (
      typeof requested === "string" &&
      requested
        .split(",")
        .map((value) => value.trim())
        .includes(etag)
    ) {
      res.statusCode = 304;
      res.setHeader("ETag", etag);
      res.setHeader("Cache-Control", cache);
      res.end();
      return;
    }
  }

  res.statusCode = status;
  for (const [key, value] of Object.entries(
    baseHeaders(contentType, cache),
  )) {
    res.setHeader(key, value);
  }
  res.setHeader("ETag", etag);
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.setHeader("Content-Length", String(buffer.byteLength));

  if (req.method === "HEAD") {
    res.end();
    return;
  }

  res.end(buffer);
}

function sendJson(
  req: IncomingMessage,
  res: ServerResponse,
  status: number,
  payload: unknown,
  cache = "no-store",
): void {
  send(req, res, status, "application/json; charset=utf-8", JSON.stringify(payload), cache);
}

export async function handleNodeRequest(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    const path = url.pathname.replace(/\/+$/, "") || "/";

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");

    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.setHeader("Access-Control-Max-Age", "86400");
      res.end();
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.statusCode = 405;
      res.setHeader("Allow", "GET, HEAD, OPTIONS");
      res.end("Method Not Allowed");
      return;
    }

    if (path === "/api" || path === "/api/render") {
      const query = readQuery(url.search);

      try {
        const svg = renderSvg(query);
        send(
          req,
          res,
          200,
          "image/svg+xml; charset=utf-8",
          svg,
          cacheControl(query),
          {
            "Content-Security-Policy":
              "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
          },
        );
      } catch (error) {
        if (error instanceof InvalidTypeError) {
          send(
            req,
            res,
            200,
            "text/html; charset=utf-8",
            error.message,
            "no-store",
          );
          return;
        }

        console.error("capsule-render: render failed", error);
        send(
          req,
          res,
          500,
          "text/plain; charset=utf-8",
          "Internal Server Error",
          "no-store",
        );
      }
      return;
    }

    if (path === "/api/options") {
      sendJson(req, res, 200, getGeneratorOptions(), "public, max-age=3600");
      return;
    }

    if (path === "/api/health") {
      sendJson(
        req,
        res,
        200,
        {
          status: "ok",
          service: SERVICE_NAME,
          version: VERSION,
          timestamp: new Date().toISOString(),
          uptime: Math.round(process.uptime()),
        },
        "no-store",
      );
      return;
    }

    sendJson(req, res, 404, { error: "Not Found" });
  } catch (error) {
    console.error("capsule-render: request failed", error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
    }
    res.end("Internal Server Error");
  }
}
