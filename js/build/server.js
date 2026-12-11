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
    server.registerTool("get_stock_symbols", {
        description: "Get stock symbols",
        inputSchema: z.object({
            exchange: z.string().describe("exchange code"),
            securityType: z.string().describe("security type"),
            mic: z.string().describe("MIC code"),
            currency: z.string().describe("currency"),
        }),
    }, async ({ exchange, securityType, mic, currency }) => {
        const url = `%FINNHUB_API_BASE/stock/symbol`;
        const headers = {
            "X-Finnhub-Token": FINNHUB_API_TOKEN,
            "Content-Type": "application/json",
        };
        console.log('gleb');
        const response = await makeAPIRequest(url, headers, { exchange, securityType, mic, currency });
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
                    text: "stock symbols"
                }
            ],
            isError: false
        };
    });
    return server;
}
