import { beforeEach, describe, expect, mock, test } from 'bun:test';
import type { CommandContext } from '../src/types';

const scheduled: Array<Record<string, unknown>> = [];

mock.module('../src/libs/reminders', () => ({
    scheduleReminder: async (_client: unknown, input: Record<string, unknown>) => {
        scheduled.push(input);
        return input;
    },
    restoreReminders: async () => {},
}));

const { default: remind, parseDuration } = await import('../src/commands/utility/remind');

const ctxWith = (options: Record<string, unknown>, args: string[] = []) => {
    const replies: unknown[] = [];
    const sent: unknown[] = [];
    const ctx = {
        client: {},
        guild: { id: 'guild-1' },
        channel: { id: 'channel-1' },
        user: { id: 'user-1', displayAvatarURL: () => 'https://example.com/avatar.png' },
        args,
        options: new Map(Object.entries(options)),
        reply: async (payload: unknown) => {
            replies.push(payload);
        },
        send: async (payload: unknown) => {
            sent.push(payload);
        },
    } as unknown as CommandContext;
    return { ctx, replies, sent };
};

beforeEach(() => {
    scheduled.length = 0;
});

describe('parseDuration', () => {
    test('parses each supported unit', () => {
        expect(parseDuration('1s')).toBe(1000);
        expect(parseDuration('30s')).toBe(30000);
        expect(parseDuration('10m')).toBe(600000);
        expect(parseDuration('2h')).toBe(7200000);
        expect(parseDuration('1d')).toBe(86400000);
        expect(parseDuration('7d')).toBe(604800000);
    });

    test('accepts whitespace and uppercase units', () => {
        expect(parseDuration(' 10 m ')).toBe(600000);
        expect(parseDuration('2H')).toBe(7200000);
        expect(parseDuration('1D')).toBe(86400000);
    });

    test('rejects malformed durations', () => {
        for (const input of ['', 'm', '10', '10x', '-5m', '1.5h', '10m30s', 'ten minutes', '10min']) {
            expect(parseDuration(input), input).toBeNull();
        }
    });

    test('zero parses to zero so the caller range check rejects it', () => {
        expect(parseDuration('0s')).toBe(0);
    });
});

describe('remind command validation', () => {
    test('schedules a valid slash reminder', async () => {
        const { ctx, sent } = ctxWith({ time: '10m', todo: 'buy milk' });
        const before = Date.now();
        await remind.execute(ctx);

        expect(scheduled).toHaveLength(1);
        expect(scheduled[0]).toMatchObject({
            userId: 'user-1',
            guildId: 'guild-1',
            channelId: 'channel-1',
            text: 'buy milk',
        });
        const remindAt = (scheduled[0]!.remindAt as Date).getTime();
        expect(remindAt).toBeGreaterThanOrEqual(before + 600000);
        expect(remindAt).toBeLessThanOrEqual(Date.now() + 600000);
        expect(sent).toHaveLength(1);
    });

    test('schedules a valid prefix reminder from args', async () => {
        const { ctx } = ctxWith({}, ['2h', 'call', 'mom']);
        await remind.execute(ctx);
        expect(scheduled).toHaveLength(1);
        expect(scheduled[0]!.text).toBe('call mom');
    });

    test('accepts the boundary durations 1s and 7d', async () => {
        await remind.execute(ctxWith({ time: '1s', todo: 'now' }).ctx);
        await remind.execute(ctxWith({ time: '7d', todo: 'later' }).ctx);
        expect(scheduled).toHaveLength(2);
    });

    test('rejects durations outside 1 second to 7 days', async () => {
        for (const time of ['0s', '8d', '10000d', 'soon', '10']) {
            const { ctx, replies } = ctxWith({ time, todo: 'something' });
            await remind.execute(ctx);
            expect(scheduled, time).toHaveLength(0);
            expect(String(replies[0]), time).toContain('between 1 second and 7 days');
        }
    });

    test('rejects missing time and missing text', async () => {
        const noTime = ctxWith({});
        await remind.execute(noTime.ctx);
        expect(String(noTime.replies[0])).toContain('set a time');

        const noText = ctxWith({ time: '10m', todo: '   ' });
        await remind.execute(noText.ctx);
        expect(String(noText.replies[0])).toContain('state a reminder');
        expect(scheduled).toHaveLength(0);
    });

    test('enforces the 500 character limit', async () => {
        const atLimit = ctxWith({ time: '10m', todo: 'x'.repeat(500) });
        await remind.execute(atLimit.ctx);
        expect(scheduled).toHaveLength(1);

        const overLimit = ctxWith({ time: '10m', todo: 'x'.repeat(501) });
        await remind.execute(overLimit.ctx);
        expect(scheduled).toHaveLength(1);
        expect(String(overLimit.replies[0])).toContain('500');
    });
});
