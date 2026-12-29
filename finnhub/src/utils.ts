import { Redis } from "ioredis";

let redis: Redis<'legacy'> | null = null;
export function getRedisInstance(): Redis<'legacy'> {
  if (redis) return redis;
  redis = new Redis({
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379"),
    password: process.env.REDIS_PASSWORD || undefined,

    // Fail queued commands after 1 retry (~100 ms) instead of default 20 (~10 s)
    maxRetriesPerRequest: 1,

    // Tight connection + command timeouts
    connectTimeout: 3000,
    commandTimeout: 1000,

    // Linear backoff, capped at 2 s (simpler than default exponential)
    retryStrategy: (times) => {
      if (times > 5) return null;
      return Math.min(times * 200, 2000);
    },

    // Keep the connection alive
    keepAlive: 10000,
  });
  redis.on("error", (err) => console.error("Redis error:", err.message));
  return redis;
}

export function cacheKey(toolName: string, args?: Record<string, unknown>) {
  let key = `finnhub:${toolName}`;
  if (args) {
    const serialized = JSON.stringify(args);
    const hash = serialized.length > 200
      ? Buffer.from(serialized).toString("base64")
      : serialized;
    key = `${key}:${hash}`;
  }
  return key;
}

export async function makeAPIRequest<T>(url: string, headers: object, body?: object): Promise<T | null> {
  try {
    const init: RequestInit = {
      headers
    };
    if (body) init.body = JSON.stringify(body);

    const response = await fetch(url, init);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const jsonResponse = await response.json()
    return (jsonResponse) as T;
  } catch (error) {
    console.error("Error making API request:", error);
    return null;
  }
}

type SecurityTypeResponse = {
  values?: string[];
  error?: string;
  warning?: string;
};

export async function fetchSecurityTypes(): Promise<string[]> {
  const redis = getRedisInstance();
  const key = cacheKey("securityTypes");

  try {
    const cached = await redis.get(key);
    if (cached) {
      console.error('Redis get key found:', key)
      return JSON.parse(cached);
    }
  } catch (error) {
    console.error("Redis get error:", error)
  }

  try {
    const res = await fetch("https://api.openfigi.com/v3/mapping/values/securityType");

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    const { values, error, warning }= await res.json() as SecurityTypeResponse;

    if (error) throw new Error(error);
    if (warning) throw new Error(warning);
    if (!values) throw new Error("Values undefined");

    try {
      await redis.set(key, JSON.stringify(values), "EX", 300);
      console.error('Redis set key:', key)
    } catch (error) {
      console.error("Redis set error:", error)
    }
    return values;
  } catch (error) {
    console.error("Error making API request:", error);
    return [];
  }
}

type StructuredContentItem = {
  type: "text";
  text: string;
}

type StructuredContent = {
  structuredContent: object;
  isError: boolean;
  content: StructuredContentItem[];
}

export function returnStructuredContent(data: object | string): StructuredContent {
  let structuredContent: object;

  if (typeof data === 'object') {
    structuredContent = data;
  } else {
    structuredContent = JSON.parse(data);
  }

  return {
    content: [{ type: "text", text: typeof data === 'string' ? data : JSON.stringify(data) }],
    structuredContent,
    isError: false,
  };
}
