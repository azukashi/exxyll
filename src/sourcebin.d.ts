declare module 'sourcebin' {
    export function create(
        files: { name?: string; content: string; language?: string }[],
        options?: { title?: string; description?: string },
    ): Promise<{ url: string }>;
}
