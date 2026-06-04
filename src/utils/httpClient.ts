const DEFAULT_TIMEOUT = 10000;
const MAX_RETRIES = 3;

export interface HttpClientOptions {
  timeout?: number;
  retries?: number;
  retryOnStatus?: number[];
}

export async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout = DEFAULT_TIMEOUT): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(id);
  }
}

export async function fetchWithRetry(url: string, options: RequestInit = {}, opts: HttpClientOptions = {}): Promise<Response> {
  const { timeout = DEFAULT_TIMEOUT, retries = MAX_RETRIES, retryOnStatus = [] } = opts;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (attempt > 0) {
        const delayMs = Math.min(1000 * Math.pow(2, attempt - 1), 8000);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
      const response = await fetchWithTimeout(url, options, timeout);

      if (!response.ok && attempt < retries && retryOnStatus.includes(response.status)) {
        lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
        const delayMs = Math.min(1000 * Math.pow(2, attempt), 8000);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }

      return response;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < retries) {
        continue;
      }
    }
  }

  throw lastError || new Error('Request failed after all retries');
}
