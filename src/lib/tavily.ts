import { tavily, type TavilyClient } from "@tavily/core";

let client: TavilyClient | null = null;

function getClient(): TavilyClient | null {
  if (!process.env.TAVILY_API_KEY) return null;
  if (!client) {
    client = tavily({ apiKey: process.env.TAVILY_API_KEY });
  }
  return client;
}

export interface ExtractedPage {
  url: string;
  title: string | null;
  content: string;
}

/**
 * Extract content from a single URL using Tavily Extract.
 * Handles JS-rendered pages and returns clean markdown.
 */
export async function extractPage(url: string): Promise<ExtractedPage | null> {
  const client = getClient();
  if (!client) return null;

  try {
    const response = await client.extract([url], {
      extractDepth: "advanced",
      format: "markdown",
      timeout: 30000,
    });

    if (response.results.length > 0) {
      const result = response.results[0];
      return {
        url: result.url,
        title: result.title,
        content: result.rawContent,
      };
    }

    return null;
  } catch (error) {
    console.error(`Tavily extract failed for ${url}:`, error);
    return null;
  }
}

/**
 * Extract content from multiple URLs in batch.
 * Tavily supports up to 20 URLs per extract call.
 */
export async function extractPages(
  urls: string[]
): Promise<ExtractedPage[]> {
  const client = getClient();
  if (!client) return [];

  const results: ExtractedPage[] = [];
  // Tavily extract supports batching — process in chunks of 20
  const batchSize = 20;

  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    try {
      const response = await client.extract(batch, {
        extractDepth: "advanced",
        format: "markdown",
        timeout: 30000,
      });

      for (const result of response.results) {
        results.push({
          url: result.url,
          title: result.title,
          content: result.rawContent,
        });
      }
    } catch (error) {
      console.error(`Tavily batch extract failed:`, error);
    }
  }

  return results;
}

/**
 * Map a website to discover all linked pages.
 * Useful for finding career/jobs pages from a company website.
 */
export async function mapSite(
  url: string,
  options?: { limit?: number; instructions?: string }
): Promise<string[]> {
  const client = getClient();
  if (!client) return [];

  try {
    const response = await client.map(url, {
      limit: options?.limit ?? 50,
      instructions: options?.instructions,
      timeout: 30000,
    });

    return response.results;
  } catch (error) {
    console.error(`Tavily map failed for ${url}:`, error);
    return [];
  }
}

/**
 * Crawl a site starting from a URL, following links to discover content.
 * Good for portfolio pages that link out to company pages.
 */
export async function crawlSite(
  url: string,
  options?: {
    maxDepth?: number;
    maxBreadth?: number;
    limit?: number;
    instructions?: string;
    selectPaths?: string[];
  }
): Promise<Array<{ url: string; content: string }>> {
  const client = getClient();
  if (!client) return [];

  try {
    const response = await client.crawl(url, {
      maxDepth: options?.maxDepth ?? 1,
      maxBreadth: options?.maxBreadth ?? 20,
      limit: options?.limit ?? 20,
      instructions: options?.instructions,
      selectPaths: options?.selectPaths,
      extractDepth: "advanced",
      format: "markdown",
      timeout: 60000,
    });

    return response.results.map((r) => ({
      url: r.url,
      content: r.rawContent,
    }));
  } catch (error) {
    console.error(`Tavily crawl failed for ${url}:`, error);
    return [];
  }
}

export function isTavilyConfigured(): boolean {
  return !!process.env.TAVILY_API_KEY;
}
