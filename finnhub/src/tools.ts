import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  getRedisInstance,
  cacheKey,
  makeAPIRequest,
  fetchSecurityTypes,
  returnStructuredContent,
} from './utils.js';
import { micCodes, currencyCodes } from './constants.js';

const FINNHUB_API_TOKEN = process.env.FINNHUB_API_TOKEN;
const FINNHUB_API_BASE = "https://finnhub.io/api/v1";

interface StockSymbol {
  currency: string;
  description: string;
  displaySymbol: string;
  figi: string;
  isin: string;
  mic: string;
  shareClassFIGI: string;
  symbol: string;
  symbol2: string;
  type: string;
}

export async function buildTools(server: McpServer) {
  const securityTypes = await fetchSecurityTypes();
  server.registerTool(
    "get_stock_symbols",
    {
      description: "Get stock symbols",
      inputSchema: z.object({
        exchange: z.string().describe("exchange code").default('US'),
        securityType: (securityTypes.length > 0
          ? z.enum(securityTypes as [string, ...string[]])
          : z.string()
        ).describe("security type").optional(),
        mic: z.enum(micCodes).describe("MIC code").default("XNYS"),
        currency: z.enum(currencyCodes).describe("currency").default("USD"),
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
      const redis = getRedisInstance();
      const key = cacheKey("get_stock_symbols", { exchange, securityType, mic, currency });
      try {
        const cached = await redis.get(key);
        if (cached) {
          console.error("Redis get key found:", key)
          return returnStructuredContent(cached);
        }
      } catch (error) {
        console.error("Redis get error:", error)
      }

      const url = `${FINNHUB_API_BASE}/stock/symbol`;
      const headers = {
        "X-Finnhub-Token": FINNHUB_API_TOKEN,
        "Content-Type": "application/json",
      };
      const params = new URLSearchParams({ exchange, currency });
      if(securityType) params.set("securityType", securityType)
      if(mic) params.set("mic", mic)

      const response: StockSymbol[] | null = await makeAPIRequest(`${url}?${params}`, headers)

      if (!response) {
        console.error("get_stock_symbols no response")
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

      try {
        await redis.set(key, JSON.stringify(response), "EX", 300);
        console.error('Redis set key:', key)
      } catch (error) {
        console.error("Redis set error:", error)
      }

      console.error("get_stock_symbols response")
      return returnStructuredContent(response);
    }
  );
  return server;
}
