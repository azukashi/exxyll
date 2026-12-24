import { describe, expect, mock, test } from 'bun:test';
import { Collection, Events, PermissionFlagsBits, PermissionsBitField } from 'discord.js';
import type { Command, CommandContext, ExxyllClient } from '../src/types';

const xpGrants: Array<{ userId: string; guildId: string; amount: number }> = [];

mock.module('../src/libs/levelling', () => ({
    xpFor: (level: number) => 100 * level * level,
    levelFor: (xp: number) => Math.floor(Math.sqrt(Math.max(xp, 0) / 100)),
    appendXp: async (userId: string, guildId: string, amount: number) => {
        xpGrants.push({ userId, guildId, amount });
        return { userId, guildId, xp: amount, level: 0, leveledUp: false };
    },
    fetchLevel: async () => null,
    leaderboard: async () => [],
}));

const { registerCommandHandlers } = await import('../src/handler');

let sequence = 0;

interface Setup {
    client: ExxyllClient;
    emitMessage: (message: unknown) => Promise<void>;
    emitInteraction: (interaction: unknown) => Promise<void>;
    executed: CommandContext[];
}

const setup = (prefix = '!'): Setup => {
    const executed: CommandContext[] = [];
    const record = (name: string, extra: Partial<Command> = {}): Command => ({
        name,
        description: `${name} command`,
        category: 'Test',
        execute: async ctx => {
            executed.push(ctx);
        },
        ...extra,
    });
    const commands = new Collection<string, Command>([
        ['ping', record('ping', { aliases: ['p'] })],
        ['slashonly', record('slashonly', { prefix: false })],
        ['Avatar', record('Avatar', { contextMenu: 'USER', prefix: false })],
    ]);
    const handlers = new Map<string, (payload: never) => Promise<void>>();
    const client = {
        commands,
        aliases: new Collection([['p', 'ping']]),
        prefix: async () => prefix,
        on: (event: string, handler: (payload: never) => Promise<void>) => {
            handlers.set(event, handler);
        },
    } as unknown as ExxyllClient;
    registerCommandHandlers(client);
    return {
        client,
        executed,
        emitMessage: message => handlers.get(Events.MessageCreate)!(message as never),
        emitInteraction: interaction => handlers.get(Events.InteractionCreate)!(interaction as never),
    };
};

const messageWith = (content: string, overrides: Record<string, unknown> = {}) => {
    sequence += 1;
    const replies: unknown[] = [];
    const message = {
        content,
        author: { id: `user-${sequence}`, bot: false },
        guild: {
            id: `guild-${sequence}`,
            members: { me: { permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]) } },
        },
        member: { permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]) },
        channel: { id: 'channel-1', send: async (payload: unknown) => payload },
        reply: async (payload: unknown) => {
            replies.push(payload);
            return payload;
        },
        ...overrides,
    };
    return { message, replies };
};

describe('prefix dispatch', () => {
    test('parses the command name and args after the prefix', async () => {
        const { emitMessage, executed } = setup();
        await emitMessage(messageWith('!ping hello   wide world').message);
        expect(executed).toHaveLength(1);
        expect(executed[0]!.args).toEqual(['hello', 'wide', 'world']);
        expect(executed[0]!.options.size).toBe(0);
        expect(executed[0]!.message).toBeDefined();
    });

    test('resolves aliases and ignores command name case', async () => {
        const { emitMessage, executed } = setup();
        await emitMessage(messageWith('!P').message);
        await emitMessage(messageWith('!PiNg').message);
        expect(executed).toHaveLength(2);
    });

    test('matches the prefix case-insensitively', async () => {
        const { emitMessage, executed } = setup('Ex!');
        await emitMessage(messageWith('ex!ping').message);
        await emitMessage(messageWith('EX!ping').message);
        expect(executed).toHaveLength(2);
    });

    test('tolerates whitespace between prefix and command', async () => {
        const { emitMessage, executed } = setup();
        await emitMessage(messageWith('!   ping').message);
        expect(executed).toHaveLength(1);
    });

    test('ignores messages without the prefix, unknown commands and a bare prefix', async () => {
        const { emitMessage, executed } = setup();
        await emitMessage(messageWith('ping').message);
        await emitMessage(messageWith('!unknowncmd').message);
        await emitMessage(messageWith('!').message);
        await emitMessage(messageWith('!   ').message);
        expect(executed).toHaveLength(0);
    });

    test('ignores bots and direct messages', async () => {
        const { emitMessage, executed } = setup();
        await emitMessage(messageWith('!ping', { author: { id: 'bot-1', bot: true } }).message);
        await emitMessage(messageWith('!ping', { guild: null, member: null }).message);
        expect(executed).toHaveLength(0);
    });

    test('prefix invocation cannot reach slash-only or context menu commands', async () => {
        const { emitMessage, executed } = setup();
        await emitMessage(messageWith('!slashonly').message);
        await emitMessage(messageWith('!Avatar').message);
        expect(executed).toHaveLength(0);
    });

    test('grants xp once per cooldown window but still runs the command', async () => {
        const { emitMessage, executed } = setup();
        const { message } = messageWith('!ping');
        const before = xpGrants.length;
        await emitMessage(message);
        await emitMessage(message);
        expect(executed).toHaveLength(2);
        expect(xpGrants.length).toBe(before + 1);
        const grant = xpGrants[xpGrants.length - 1]!;
        expect(grant.amount).toBeGreaterThanOrEqual(1);
        expect(grant.amount).toBeLessThanOrEqual(34);
    });

    test('does not grant xp for unknown commands', async () => {
        const { emitMessage } = setup();
        const before = xpGrants.length;
        await emitMessage(messageWith('!nope').message);
        expect(xpGrants.length).toBe(before);
    });
});

describe('interaction dispatch', () => {
    const interactionWith = (commandName: string, data: Array<Record<string, unknown>> = []) => {
        const calls = { deferred: 0, replies: [] as unknown[], followUps: [] as unknown[] };
        const interaction = {
            commandName,
            guild: {
                id: 'guild-x',
                members: { me: { permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]) } },
            },
            member: { permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]) },
            channel: { id: 'channel-1' },
            user: { id: 'user-x' },
            isChatInputCommand: () => true,
            isContextMenuCommand: () => false,
            options: { data },
            deferReply: async () => {
                calls.deferred += 1;
            },
            reply: async (payload: unknown) => {
                calls.replies.push(payload);
            },
            followUp: async (payload: unknown) => {
                calls.followUps.push(payload);
                return payload;
            },
        };
        return { interaction, calls };
    };

    test('defers, maps options and executes the command', async () => {
        const { emitInteraction, executed } = setup();
        const { interaction, calls } = interactionWith('ping', [
            { name: 'query', value: 'hello' },
            { name: 'amount', value: 3 },
            { name: 'target', user: { id: 'user-y' } },
        ]);
        await emitInteraction(interaction);

        expect(calls.deferred).toBe(1);
        expect(executed).toHaveLength(1);
        expect(executed[0]!.options.get('query')).toBe('hello');
        expect(executed[0]!.options.get('amount')).toBe(3);
        expect((executed[0]!.options.get('target') as { id: string }).id).toBe('user-y');
        expect(executed[0]!.interaction).toBeDefined();
    });

    test('unknown slash commands get an ephemeral reply and no defer', async () => {
        const { emitInteraction, executed } = setup();
        const { interaction, calls } = interactionWith('missing');
        await emitInteraction(interaction);

        expect(executed).toHaveLength(0);
        expect(calls.deferred).toBe(0);
        expect(calls.replies).toEqual([{ content: 'That command is not available.', ephemeral: true }]);
    });

    test('ignores interactions outside a guild', async () => {
        const { emitInteraction, executed } = setup();
        const { interaction } = interactionWith('ping');
        await emitInteraction({ ...interaction, guild: null, member: null });
        expect(executed).toHaveLength(0);
    });

    test('ignores non-command interactions', async () => {
        const { emitInteraction, executed } = setup();
        const { interaction } = interactionWith('ping');
        await emitInteraction({
            ...interaction,
            isChatInputCommand: () => false,
            isContextMenuCommand: () => false,
        });
        expect(executed).toHaveLength(0);
    });
});
