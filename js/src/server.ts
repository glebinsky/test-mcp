import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { makeAPIRequest } from './utils.js';

const FINNHUB_API_TOKEN = process.env.FINNHUB_API_TOKEN;
const FINNHUB_API_BASE = "https://finnhub.io/api/v1";

export function createFinnHubServer() {
  const server = new McpServer({
    name: "FinnHub",
    version: "1.0.0"
  });

  server.registerTool(
    "get_stock_symbols",
    {
      description: "Get stock symbols",
      inputSchema: z.object({
        exchange: z.string().describe("exchange code").default('US'),
        securityType: z.string().describe("security type").optional(),
        mic: z.enum([
          "XNYS",   // NYSE
          "XNAS",   // Nasdaq
          "XNGS",   // Nasdaq GS
          "XASE",   // NYSE American
          "BATS",   // Cboe BZX
          "ARCX",   // Cboe ARCA
          "IEXG",   // IEX
          "XNMS",   // NYSE MarketSite
          "XNCM",   // NYSE Chicago
          "OTCM",   // OTC Markets (Pink)
          "OOTC",   // OTC (Pink Current)
        ]).describe("MIC code").default("XNYS"),
        currency: z.string().describe("currency").default('USD'),
      }),
      outputSchema: z.array(z.object({
        currency: z.string(),
        description: z.string(),
        displaySymbol: z.string(),
        figi: z.string(),
        isin: z.string(),
        mic: z.string(),
        shareClassFIGI: z.string(),
        symbol: z.string(),
        symbol2: z.string(),
        type: z.string(),
      })),
    },
    async ({ exchange, securityType, mic, currency }) => {
      const url = `${FINNHUB_API_BASE}/stock/symbol`;
      const headers = {
        "X-Finnhub-Token": FINNHUB_API_TOKEN,
        "Content-Type": "application/json",
      };
      const params = new URLSearchParams({ exchange, currency });
      if(securityType) params.set("securityType", securityType)
      if(mic) params.set("mic", mic)

      const response = await makeAPIRequest(`${url}?${params}`, headers)

      if (!response) {
        return {
          content: [
            {
              type: "text",
              text: "Failed to retrieve stock symbols"
            }
          ],
          isError: true
        };
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(response),
          }
        ],
        structuredContent: response,
        isError: false
      };
    }
  );
  return server;
}
