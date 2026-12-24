import { afterEach, describe, expect, mock, test } from 'bun:test';
import { buildUrl, fetchJson } from '../src/libs/http';

const realFetch = globalThis.fetch;

afterEach(() => {
    globalThis.fetch = realFetch;
});

describe('buildUrl', () => {
    test('encodes user input as query parameters', () => {
        expect(buildUrl('https://example.com/search', { q: 'a & b #c', limit: 1 })).toBe(
            'https://example.com/search?q=a+%26+b+%23c&limit=1',
        );
    });

    test('returns the base url untouched without params', () => {
        expect(buildUrl('https://example.com/search')).toBe('https://example.com/search');
        expect(buildUrl('https://example.com/search', {})).toBe('https://example.com/search');
    });

    test('skips null and undefined but keeps falsy values', () => {
        expect(buildUrl('https://example.com/', { a: null, b: undefined, c: 0, d: false, e: '' })).toBe(
            'https://example.com/?c=0&d=false&e=',
        );
    });

    test('stringifies numbers and booleans', () => {
        expect(buildUrl('https://example.com/', { page: 2, safe: true })).toBe('https://example.com/?page=2&safe=true');
    });

    test('merges with query parameters already in the base url', () => {
        expect(buildUrl('https://example.com/?lang=en', { q: 'x' })).toBe('https://example.com/?lang=en&q=x');
    });

    test('overwrites a parameter that already exists in the base url', () => {
        expect(buildUrl('https://example.com/?q=old', { q: 'new' })).toBe('https://example.com/?q=new');
    });

    test('encodes unicode and reserved characters in keys and values', () => {
        const url = buildUrl('https://example.com/', { 'a b': 'café/x?y' });
        expect(url).toBe('https://example.com/?a+b=caf%C3%A9%2Fx%3Fy');
    });

    test('throws on an invalid base url', () => {
        expect(() => buildUrl('not a url')).toThrow();
    });
});

describe('fetchJson', () => {
    test('returns parsed JSON and requests the built url with a timeout signal', async () => {
        const fetchMock = mock(async (_url: string, _init?: RequestInit) => Response.json({ ok: true }));
        globalThis.fetch = fetchMock as unknown as typeof fetch;

        await expect(fetchJson('https://example.com/api', { q: 'a b' })).resolves.toEqual({ ok: true });
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, init] = fetchMock.mock.calls[0]!;
        expect(url).toBe('https://example.com/api?q=a+b');
        expect(init?.signal).toBeInstanceOf(AbortSignal);
    });

    test('throws with the status code on a non-ok response', async () => {
        globalThis.fetch = mock(async () => new Response('nope', { status: 503 })) as unknown as typeof fetch;
        await expect(fetchJson('https://example.com/api')).rejects.toThrow('Request failed with status 503');
    });

    test('propagates network failures', async () => {
        globalThis.fetch = mock(async () => {
            throw new TypeError('fetch failed');
        }) as unknown as typeof fetch;
        await expect(fetchJson('https://example.com/api')).rejects.toThrow('fetch failed');
    });
});
