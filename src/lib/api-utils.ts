/**
 * Retry helper with exponential backoff for resilient API calls
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries: number = 3
): Promise<Response> {
  let lastError: Error | null = null;

  for (let i = 0; i < maxRetries; i++) {
    try {
      // Use AbortSignal.timeout if available (newer browsers)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response.ok || response.status === 404) {
          return response;
        }

        // Don't retry on 5xx errors immediately, use exponential backoff
        if (response.status >= 500) {
          throw new Error(`Server error: ${response.status}`);
        }

        return response;
      } catch (err) {
        clearTimeout(timeoutId);
        throw err;
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      if (i < maxRetries - 1) {
        // Exponential backoff: 500ms, 1s, 2s
        const delay = Math.min(500 * Math.pow(2, i), 5000);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Fetch failed after all retries');
}

/**
 * Wrapper for safe JSON parsing with fallback
 */
export async function safeJsonResponse(response: Response, fallback: any = null): Promise<any> {
  try {
    if (!response.ok) {
      console.warn(`Response not ok: ${response.status}`);
      return fallback;
    }
    return await response.json();
  } catch (err) {
    console.error('Failed to parse JSON response:', err);
    return fallback;
  }
}
