import type { IncomingMessage, ServerResponse } from "node:http";
import type { Connect, Plugin } from "vite";
import { handleNodeRequest } from "./handler.js";

export function capsuleApiPlugin(): Plugin {
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (!req.url || !req.url.startsWith("/api")) {
      next();
      return;
    }

    void handleNodeRequest(req, res).catch((error: unknown) => {
      console.error("capsule-render: dev API failed", error);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
      }
      res.end("Internal Server Error");
    });
  };

  return {
    name: "capsule-render-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export type ApiRequest = IncomingMessage;
export type ApiResponse = ServerResponse;
