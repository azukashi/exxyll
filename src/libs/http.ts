export const buildUrl = (base: string, params: Record<string, unknown> = {}): string => {
    const url = new URL(base);
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    }
    return url.toString();
};

export const fetchJson = async <T = unknown>(base: string, params?: Record<string, unknown>): Promise<T> => {
    const response = await fetch(buildUrl(base, params), { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    return (await response.json()) as T;
};
