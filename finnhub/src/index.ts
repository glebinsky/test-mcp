#!/usr/bin/env node
import { randomUUID } from "node:crypto";
import express from "express";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { isInitializeRequest } from "@modelcontextprotocol/server";
import { buildTools } from "./tools.js"; // your existing tool registration

async function createServer(): Promise<McpServer> {
  const server = new McpServer({ name: "finnhub", version: "1.0.0" });
  await buildTools(server);
  return server;
}

const transport = process.env.MCP_TRANSPORT || "stdio";

if (transport === "streamable-http") {
  const app = express();
  app.use(express.json());

  const transports: Record<string, NodeStreamableHTTPServerTransport> = {};

  app.post("/mcp", async (req, res) => {
    const sessionId = req.headers["mcp-session-id"] as string | undefined;

    if (sessionId && transports[sessionId]) {
      // Reuse existing session
      await transports[sessionId].handleRequest(req, res, req.body);
      return;
    }

    if (!sessionId && isInitializeRequest(req.body)) {
      // New session
      const server = await createServer();
      const newSessionId = randomUUID();

      const t = new NodeStreamableHTTPServerTransport({
        sessionIdGenerator: () => newSessionId,
        onsessioninitialized: (id) => {
          transports[id] = t;
        },
      });

      // Register BEFORE handleRequest — guarantees the session exists
      // before any subsequent request can arrive
      transports[newSessionId] = t;

      await server.connect(t);
      await t.handleRequest(req, res, req.body);
      return;
    }

    res.status(400).json({ error: "Bad request" });
  });

  // Optional: GET for SSE stream (server-initiated messages)
  app.get("/mcp", async (req, res) => {
    const sessionId = req.headers["mcp-session-id"] as string | undefined;
    if (!sessionId || !transports[sessionId]) {
      res.status(400).send("Invalid or missing session ID");
      return;
    }
    await transports[sessionId].handleRequest(req, res);
  });

  // Optional: DELETE to end a session
  app.delete("/mcp", async (req, res) => {
    const sessionId = req.headers["mcp-session-id"] as string | undefined;
    if (sessionId && transports[sessionId]) {
      await transports[sessionId].handleRequest(req, res);
      delete transports[sessionId];
    }
    res.status(200).end();
  });

  const port = parseInt(process.env.MCP_HTTP_PORT || "8000");
  app.listen(port, "0.0.0.0", () => {
    console.log(`MCP server listening on http://0.0.0.0:${port}/mcp`);
  });
} else {
  serveStdio(createServer);
}
