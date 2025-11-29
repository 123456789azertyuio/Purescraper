import { ScrapeResult } from '../types';

/**
 * Fetches the HTML content of a URL using multiple CORS proxy fallbacks.
 * This increases reliability if one proxy is down or blocked.
 */
export const fetchHtml = async (targetUrl: string): Promise<ScrapeResult> => {
  // List of proxies to try in order
  const strategies = [
    {
      name: 'AllOrigins',
      fetch: async (url: string) => {
        // AllOrigins returns JSON { contents: string, status: { http_code: number, ... } }
        // We add a timestamp to prevent caching issues to ensure fresh content
        const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}&disableCache=${Date.now()}`);
        if (!response.ok) throw new Error(`Proxy responded with ${response.status}`);
        const data = await response.json();
        if (!data.contents) throw new Error('No content in response');
        return {
          content: data.contents,
          status: data.status?.http_code || 200
        };
      }
    },
    {
      name: 'CorsProxy.io',
      fetch: async (url: string) => {
        // CorsProxy.io returns the raw response
        // Note: This proxy is often more robust for direct HTML fetching
        const response = await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}`);
        if (!response.ok) throw new Error(`Proxy responded with ${response.status}`);
        const content = await response.text();
        if (!content) throw new Error('Empty content received');
        return {
          content,
          status: response.status
        };
      }
    }
  ];

  let lastError: Error | null = null;

  for (const strategy of strategies) {
    try {
      const result = await strategy.fetch(targetUrl);
      
      return {
        url: targetUrl,
        timestamp: Date.now(),
        content: result.content,
        status: result.status,
        contentLength: result.content.length,
      };
    } catch (error: any) {
      console.warn(`Strategy ${strategy.name} failed for ${targetUrl}:`, error);
      lastError = error;
      // Continue to next proxy
    }
  }

  throw new Error(`Unable to scrape content. ${lastError?.message || 'Network error'}`);
};

/**
 * Fetches multiple URLs with limited concurrency to avoid overwhelming the browser/proxies.
 */
export const fetchBulkHtml = async (
  urls: string[], 
  onProgress: (completed: number, total: number, currentUrl: string) => void
): Promise<ScrapeResult[]> => {
  const results: ScrapeResult[] = [];
  const queue = [...urls];
  const total = urls.length;
  const CONCURRENCY_LIMIT = 3; // Process 3 URLs at a time

  let completedCount = 0;

  const worker = async () => {
    while (queue.length > 0) {
      const url = queue.shift();
      if (!url) break;

      try {
        const result = await fetchHtml(url);
        results.push(result);
      } catch (error: any) {
        // For bulk, we don't want to stop everything on one error.
        // We log the error in the result content or handle it gracefully.
        results.push({
          url,
          timestamp: Date.now(),
          content: `<!-- Error scraping ${url}: ${error.message} -->`,
          status: 0,
          contentLength: 0
        });
      } finally {
        completedCount++;
        onProgress(completedCount, total, url);
      }
    }
  };

  const workers = Array(Math.min(urls.length, CONCURRENCY_LIMIT))
    .fill(null)
    .map(() => worker());

  await Promise.all(workers);
  return results;
};

export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch (_) {
    return false;
  }
};
