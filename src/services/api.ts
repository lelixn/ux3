const API_BASE = import.meta.env?.VITE_API_URL || 'http://localhost:4000';

export interface GenerateSceneResponse {
  success: boolean;
  scene?: unknown;
  error?: string;
  cached?: boolean;
}

export async function generateScene(
  prompt: string,
  signal?: AbortSignal,
): Promise<GenerateSceneResponse> {
  const MAX_ATTEMPTS = 3;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (signal?.aborted) {
      return { success: false, error: 'Generation cancelled.' };
    }

    try {
      const res = await fetch(`${API_BASE}/api/scenes/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
        signal,
      });

      const data = await res.json().catch(() => null) as GenerateSceneResponse | null;

      if (res.ok && data?.success) {
        return data;
      }

      // 400 Bad Request: client issue, do not retry
      if (res.status === 400) {
        return { success: false, error: data?.error ?? 'Invalid scene prompt description.' };
      }

      // 429 Rate Limit or 503/504 Service Unavailable
      if (res.status === 429 || res.status === 503 || res.status === 504) {
        const wait = Math.min(1200 * 2 ** attempt, 6000);
        lastError = new Error(
          data?.error || (res.status === 429 ? 'AI rate limit reached. Retrying...' : 'AI service temporarily busy. Retrying...')
        );

        if (attempt < MAX_ATTEMPTS - 1) {
          await sleep(wait, signal);
          continue;
        }

        return { success: false, error: lastError.message };
      }

      return {
        success: false,
        error: data?.error ?? `AI server responded with error code (${res.status}).`,
      };
    } catch (err: unknown) {
      if (signal?.aborted) {
        return { success: false, error: 'Generation cancelled.' };
      }

      if (err instanceof TypeError && err.message.toLowerCase().includes('fetch')) {
        lastError = new Error('Cannot connect to UX3 AI backend. Please verify the backend is running on port 4000.');
      } else {
        lastError = err instanceof Error ? err : new Error('An unexpected connection error occurred.');
      }

      if (attempt < MAX_ATTEMPTS - 1) {
        await sleep(Math.min(800 * 2 ** attempt, 3000), signal);
        continue;
      }
    }
  }

  return { success: false, error: lastError?.message ?? 'AI scene generation failed.' };
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}
