import { getInstagramFeed } from "../../src/lib/instagramBackend";

type Handler = (event: any, context?: any) => Promise<{ statusCode: number; body: string; headers?: Record<string, string> }>;

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ success: false, error: "Method not allowed" }),
    };
  }

  try {
    const forceRefresh = event.queryStringParameters?.refresh === "true";
    const feed = await getInstagramFeed(forceRefresh);

    // Never CDN-cache fallback/error responses or explicit refresh requests
    const cacheControl =
      feed.isLive && !forceRefresh
        ? "public, max-age=300, stale-while-revalidate=900"
        : "no-store";

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": cacheControl,
      },
      body: JSON.stringify(feed),
    };
  } catch (err: any) {
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
      body: JSON.stringify({
        success: false,
        isLive: false,
        error: err?.message || "Failed to fetch Instagram feed",
      }),
    };
  }
};
