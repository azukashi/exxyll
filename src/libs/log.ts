export const logError = (scope: string, err: unknown, context?: Record<string, unknown>): void => {
    console.error(`[${new Date().toISOString()}] [${scope}]`, context ?? '', err);
};

export const withTimeout = async <T>(promise: Promise<T>, ms = 8000): Promise<T> => {
    let timer: NodeJS.Timeout | undefined;
    try {
        return await Promise.race([
            promise,
            new Promise<never>((_, reject) => {
                timer = setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms);
            }),
        ]);
    } finally {
        clearTimeout(timer);
    }
};
