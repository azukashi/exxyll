import { describe, expect, test } from 'bun:test';
import { Collection } from 'discord.js';
import { resolveTarget, resolveUser, textOption } from '../src/libs/context';
import type { CommandContext } from '../src/types';

const baseCtx = (overrides: Record<string, unknown> = {}): CommandContext =>
    ({
        args: [],
        options: new Map(),
        user: { id: '111111111111111111', username: 'caller' },
        message: undefined,
        client: { users: { fetch: async (id: string) => ({ id, username: `user-${id}` }) } },
        guild: { members: { fetch: async (id: string) => ({ id, user: { id, username: `member-${id}` } }) } },
        ...overrides,
    }) as unknown as CommandContext;

describe('textOption', () => {
    test('prefers the slash option over prefix args', () => {
        const ctx = baseCtx({ options: new Map([['query', 'from slash']]), args: ['from', 'prefix'] });
        expect(textOption(ctx, 'query')).toBe('from slash');
    });

    test('falls back to joined prefix args', () => {
        const ctx = baseCtx({ args: ['hello', 'wide', 'world'] });
        expect(textOption(ctx, 'query')).toBe('hello wide world');
    });

    test('argsFrom skips leading args such as a duration', () => {
        const ctx = baseCtx({ args: ['10m', 'buy', 'milk'] });
        expect(textOption(ctx, 'todo', 1)).toBe('buy milk');
    });

    test('stringifies non-string option values and empty input', () => {
        expect(textOption(baseCtx({ options: new Map([['amount', 42]]) }), 'amount')).toBe('42');
        expect(textOption(baseCtx(), 'missing')).toBe('');
    });
});

describe('resolveUser', () => {
    test('prefers a mentioned user', async () => {
        const mentioned = { id: '222222222222222222', username: 'mentioned' };
        const ctx = baseCtx({
            options: new Map([['user', '333333333333333333']]),
            message: { mentions: { users: new Collection([[mentioned.id, mentioned]]) } },
        });
        await expect(resolveUser(ctx)).resolves.toBe(mentioned as never);
    });

    test('fetches by id when the option is a string', async () => {
        const ctx = baseCtx({ options: new Map([['user', '333333333333333333']]) });
        const user = await resolveUser(ctx);
        expect(user?.id).toBe('333333333333333333');
    });

    test('passes through a user object option', async () => {
        const optionUser = { id: '444444444444444444', username: 'option' };
        const ctx = baseCtx({ options: new Map([['user', optionUser]]) });
        await expect(resolveUser(ctx)).resolves.toBe(optionUser as never);
    });

    test('returns undefined when nothing identifies a user', async () => {
        await expect(resolveUser(baseCtx())).resolves.toBeUndefined();
    });

    test('returns undefined when the fetch fails', async () => {
        const ctx = baseCtx({
            options: new Map([['user', '999999999999999999']]),
            client: {
                users: {
                    fetch: async () => {
                        throw new Error('Unknown User');
                    },
                },
            },
        });
        await expect(resolveUser(ctx)).resolves.toBeUndefined();
    });
});

describe('resolveTarget', () => {
    test('defaults to the caller', async () => {
        const { user, member } = await resolveTarget(baseCtx());
        expect(user.id).toBe('111111111111111111');
        expect(member?.id).toBe('111111111111111111');
    });

    test('extracts a snowflake from a mention-style arg', async () => {
        const ctx = baseCtx({ args: ['<@222222222222222222>'] });
        const { user } = await resolveTarget(ctx);
        expect(user.id).toBe('222222222222222222');
    });

    test('prefers the slash option id over args', async () => {
        const ctx = baseCtx({
            options: new Map([['user', '333333333333333333']]),
            args: ['<@222222222222222222>'],
        });
        const { user } = await resolveTarget(ctx);
        expect(user.id).toBe('333333333333333333');
    });

    test('accepts an option object with an id', async () => {
        const ctx = baseCtx({ options: new Map([['user', { id: '555555555555555555' }]]) });
        const { user } = await resolveTarget(ctx);
        expect(user.id).toBe('555555555555555555');
    });

    test('falls back to fetching the user when they are not a guild member', async () => {
        const ctx = baseCtx({
            args: ['666666666666666666'],
            guild: {
                members: {
                    fetch: async () => {
                        throw new Error('Unknown Member');
                    },
                },
            },
        });
        const { user, member } = await resolveTarget(ctx);
        expect(member).toBeNull();
        expect(user.id).toBe('666666666666666666');
    });

    test('falls back to the caller when both fetches fail', async () => {
        const ctx = baseCtx({
            args: ['777777777777777777'],
            guild: {
                members: {
                    fetch: async () => {
                        throw new Error('Unknown Member');
                    },
                },
            },
            client: {
                users: {
                    fetch: async () => {
                        throw new Error('Unknown User');
                    },
                },
            },
        });
        const { user, member } = await resolveTarget(ctx);
        expect(member).toBeNull();
        expect(user.id).toBe('111111111111111111');
    });
});
