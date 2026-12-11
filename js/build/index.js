import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createFinnHubServer } from "./server.js";
serveStdio(createFinnHubServer, {
    onerror: (error) => console.error("Finnhub MCP Server error:", error),
});
console.log("Finnhub MCP Server running on stdio");
