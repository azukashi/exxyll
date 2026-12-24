import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { ChannelType, Collection, GuildVerificationLevel, PermissionsBitField } from 'discord.js';
import type { CommandContext } from '../src/types';
import { Prefix as RealPrefix } from '../src/models/Prefix';
import { WelcomeChannel as RealWelcomeChannel } from '../src/models/WelcomeChannel';

const db = {
    prefixUpdate: mock(async () => ({})),
    prefixDelete: mock(async () => ({})),
    welcomeFind: mock(async () => null as { Channel: string } | null),
    welcomeUpdate: mock(async () => ({})),
    welcomeDelete: mock(async () => ({})),
    fetchLevel: mock(async () => null as { xp: number; level: number } | null),
    leaderboard: mock(async () => [] as Array<{ userId: string; xp: number; level: number }>),
};

mock.module('../src/models/Prefix', () => ({
    Prefix: RealPrefix,
    default: { findOneAndUpdate: db.prefixUpdate, findOneAndDelete: db.prefixDelete },
}));
mock.module('../src/models/WelcomeChannel', () => ({
    WelcomeChannel: RealWelcomeChannel,
    default: {
        findOne: db.welcomeFind,
        findOneAndUpdate: db.welcomeUpdate,
        findOneAndDelete: db.welcomeDelete,
    },
}));
mock.module('../src/libs/levelling', () => ({
    xpFor: (level: number) => 100 * level * level,
    levelFor: (xp: number) => Math.floor(Math.sqrt(Math.max(xp, 0) / 100)),
    appendXp: async () => ({ xp: 0, level: 0, leveledUp: false }),
    fetchLevel: db.fetchLevel,
    leaderboard: db.leaderboard,
}));
mock.module('canvacord', () => ({
    Font: { loadDefault: () => {} },
    RankCardBuilder: class {
        setAvatar() {
            return this;
        }
        setCurrentXP() {
            return this;
        }
        setRequiredXP() {
            return this;
        }
        setLevel() {
            return this;
        }
        setRank() {
            return this;
        }
        setBackground() {
            return this;
        }
        setUsername() {
            return this;
        }
        setDisplayName() {
            return this;
        }
        async build() {
            return Buffer.from('png');
        }
    },
}));

const ban = (await import('../src/commands/moderation/ban')).default;
const kick = (await import('../src/commands/moderation/kick')).default;
const unban = (await import('../src/commands/moderation/unban')).default;
const lockdown = (await import('../src/commands/moderation/lockdown')).default;
const slowmode = (await import('../src/commands/moderation/slowmode')).default;
const clear = (await import('../src/commands/guild/clear')).default;
const setPrefix = (await import('../src/commands/config/set-prefix')).default;
const resetPrefix = (await import('../src/commands/config/reset-prefix')).default;
const setWelcome = (await import('../src/commands/welcoming/set-welcome')).default;
const checkWelcome = (await import('../src/commands/welcoming/check-welcome')).default;
const removeWelcome = (await import('../src/commands/welcoming/remove-welcome')).default;
const rank = (await import('../src/commands/levelling/rank')).default;
const leaderboardCmd = (await import('../src/commands/levelling/leaderboard')).default;
const github = (await import('../src/commands/search/github')).default;
const urban = (await import('../src/commands/search/urban')).default;
const wikipedia = (await import('../src/commands/search/wikipedia')).default;
const eightBall = (await import('../src/commands/fun/8ball')).default;
const hug = (await import('../src/commands/fun/hug')).default;
const say = (await import('../src/commands/utility/say')).default;
const emojify = (await import('../src/commands/utility/emojify')).default;
const serverinfo = (await import('../src/commands/guild/serverinfo')).default;
const channelinfo = (await import('../src/commands/guild/channelinfo')).default;

const realFetch = globalThis.fetch;
let logSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
    process.env.PREFIX = '!';
    for (const fn of Object.values(db)) fn.mockClear();
    db.welcomeFind.mockResolvedValue(null);
    db.fetchLevel.mockResolvedValue(null);
    db.leaderboard.mockResolvedValue([]);
    logSpy = spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
    globalThis.fetch = realFetch;
    logSpy.mockRestore();
});

const user = (id: string, username = `user${id}`) => ({
    id,
    username,
    tag: `${username}#0001`,
    bot: false,
    displayAvatarURL: () => 'https://example.com/avatar.png',
});

const member = (id: string, position: number, extra: Record<string, unknown> = {}) => ({
    id,
    user: user(id),
    guild: { ownerId: 'owner-1' },
    roles: { highest: { position } },
    bannable: true,
    kickable: true,
    ban: mock(async () => {}),
    kick: mock(async () => {}),
    ...extra,
});

interface CtxOverrides {
    options?: Record<string, unknown>;
    args?: string[];
    target?: ReturnType<typeof member> | null;
    guild?: Record<string, unknown>;
    channel?: Record<string, unknown>;
    client?: Record<string, unknown>;
}

const makeCtx = (overrides: CtxOverrides = {}) => {
    const replies: unknown[] = [];
    const sent: unknown[] = [];
    const target = overrides.target === undefined ? member('target-1', 1) : overrides.target;
    const textChannel = {
        id: 'channel-1',
        type: ChannelType.GuildText,
        createdTimestamp: 1700000000000,
        bulkDelete: mock(async (amount: number) => ({ size: amount })),
        setRateLimitPerUser: mock(async () => {}),
        ...(overrides.channel ?? {}),
    };
    const guild = {
        id: 'guild-1',
        name: 'Test Guild',
        ownerId: 'owner-1',
        memberCount: 42,
        createdTimestamp: 1600000000000,
        premiumTier: 0,
        verificationLevel: GuildVerificationLevel.None,
        vanityURLCode: null,
        iconURL: () => 'https://example.com/icon.png',
        fetchOwner: async () => ({ id: 'owner-1' }),
        members: {
            fetch: async () => {
                if (!target) throw new Error('unknown member');
                return target;
            },
            unban: mock(async () => {}),
            me: { permissions: new PermissionsBitField(0n) },
        },
        bans: { fetch: mock(async () => ({ user: user('banned-1') })) },
        roles: {
            everyone: {
                permissions: new PermissionsBitField(2048n),
                edit: mock(async () => {}),
            },
            cache: new Collection<string, { id: string; toString(): string }>([
                ['guild-1', { id: 'guild-1', toString: () => '@everyone' }],
                ['role-1', { id: 'role-1', toString: () => '<@&role-1>' }],
            ]),
        },
        channels: {
            cache: new Collection<string, unknown>([['channel-1', textChannel]]),
        },
        emojis: { cache: new Collection() },
        ...(overrides.guild ?? {}),
    };
    const ctx = {
        client: {
            user: { id: 'bot-1' },
            users: { fetch: async (id: string) => user(id) },
            prefixCache: new Map([['guild-1', { prefix: '?', expiresAt: Date.now() + 60000 }]]),
            ...(overrides.client ?? {}),
        },
        guild,
        channel: textChannel,
        user: user('mod-1', 'mod'),
        member: member('mod-1', 10),
        args: overrides.args ?? [],
        options: new Map(Object.entries(overrides.options ?? {})),
        reply: async (payload: unknown) => {
            replies.push(payload);
        },
        send: async (payload: unknown) => {
            sent.push(payload);
            return {};
        },
    } as unknown as CommandContext;
    return { ctx, replies, sent, guild, textChannel, target };
};

const embedOf = (payload: unknown) => {
    const embeds = (payload as { embeds?: Array<{ data: Record<string, unknown> }> }).embeds;
    expect(embeds).toHaveLength(1);
    return embeds![0]!.data;
};

describe('moderation honesty', () => {
    test.each([
        ['ban', ban, 'ban', 'Successfully banned'],
        ['kick', kick, 'kick', 'Successfully kicked'],
    ] as const)('%s succeeds only after the action resolves', async (_name, command, method, title) => {
        const target = member('target-1', 1);
        const { ctx, sent, replies } = makeCtx({ target, options: { member: 'target-1', reason: 'spam' } });
        await command.execute(ctx);
        expect(target[method]).toHaveBeenCalledTimes(1);
        expect(replies).toHaveLength(0);
        expect(embedOf(sent[0]).title).toContain(title);
        expect(JSON.stringify(embedOf(sent[0]).fields)).toContain('spam');
    });

    test.each([
        ['ban', ban, 'ban', 'I could not ban'],
        ['kick', kick, 'kick', 'I could not kick'],
    ] as const)(
        '%s reports failure instead of success when Discord rejects',
        async (_name, command, method, message) => {
            const target = member('target-1', 1, {
                [method]: mock(async () => {
                    throw new Error('missing permissions');
                }),
            });
            const { ctx, sent, replies } = makeCtx({ target, options: { member: 'target-1' } });
            await command.execute(ctx);
            expect(sent).toHaveLength(0);
            expect(replies[0]).toContain(message);
        },
    );

    test.each([
        ['ban', ban, 'You cannot ban'],
        ['kick', kick, 'You cannot kick'],
    ] as const)('%s refuses equal-role targets without acting', async (_name, command, message) => {
        const target = member('target-1', 10);
        const { ctx, replies } = makeCtx({ target, options: { member: 'target-1' } });
        await command.execute(ctx);
        expect(target.ban).not.toHaveBeenCalled();
        expect(target.kick).not.toHaveBeenCalled();
        expect(replies[0]).toContain(message);
    });

    test('unban validates the id, checks the ban exists, then unbans', async () => {
        const bad = makeCtx({ args: ['not-an-id'] });
        await unban.execute(bad.ctx);
        expect(bad.replies[0]).toContain('valid user ID');

        const { ctx, replies, guild } = makeCtx({ args: ['123456789012345678'] });
        await unban.execute(ctx);
        expect(guild.members.unban).toHaveBeenCalledWith('123456789012345678');
        expect(replies[0]).toContain('Successfully removed');
    });

    test('unban reports failure when the unban call rejects', async () => {
        const { ctx, replies } = makeCtx({
            args: ['123456789012345678'],
            guild: {
                bans: { fetch: async () => ({}) },
                members: {
                    fetch: async () => null,
                    unban: mock(async () => {
                        throw new Error('nope');
                    }),
                },
            },
        });
        await unban.execute(ctx);
        expect(replies[0]).toContain('I could not unban');
    });

    test('clear deletes and reports the real count, rejects out-of-range amounts', async () => {
        const ok = makeCtx({ options: { amount: 5 } });
        await clear.execute(ok.ctx);
        expect(ok.textChannel.bulkDelete).toHaveBeenCalledWith(5, true);
        expect(embedOf(ok.sent[0]).description).toContain('**5**/**5**');

        for (const amount of [1, 101, 2.5]) {
            const bad = makeCtx({ options: { amount } });
            await clear.execute(bad.ctx);
            expect(bad.replies[0]).toContain('between 2 and 100');
            expect(bad.textChannel.bulkDelete).not.toHaveBeenCalled();
        }
    });

    test('clear reports failure when bulkDelete rejects', async () => {
        const { ctx, sent } = makeCtx({
            options: { amount: 5 },
            channel: {
                bulkDelete: mock(async () => {
                    throw new Error('old messages');
                }),
            },
        });
        await clear.execute(ctx);
        expect(sent[0]).toContain('I could not clear');
    });

    test('lockdown locks and unlocks, shows usage without a boolean', async () => {
        const locked = makeCtx({ options: { lock: true } });
        await lockdown.execute(locked.ctx);
        expect(locked.guild.roles.everyone.edit).toHaveBeenCalledTimes(1);
        expect(locked.sent[0]).toContain('locked down');

        const usage = makeCtx({});
        await lockdown.execute(usage.ctx);
        expect(embedOf(usage.sent[0]).title).toBe('Lockdown Server');
        expect(usage.guild.roles.everyone.edit).not.toHaveBeenCalled();
    });

    test('slowmode parses units, enforces the 6h cap, and reports failure', async () => {
        const ok = makeCtx({ args: ['2min'] });
        await slowmode.execute(ok.ctx);
        expect(ok.textChannel.setRateLimitPerUser).toHaveBeenCalledWith(120);
        expect(ok.sent[0]).toBe('Slowmode is now 2 minutes.');

        const tooLong = makeCtx({ args: ['7h'] });
        await slowmode.execute(tooLong.ctx);
        expect(tooLong.replies[0]).toContain('6 hours');

        const failing = makeCtx({
            args: ['5s'],
            channel: {
                setRateLimitPerUser: mock(async () => {
                    throw new Error('nope');
                }),
            },
        });
        await slowmode.execute(failing.ctx);
        expect(failing.replies[0]).toContain('I could not set slowmode');
    });
});

describe('config and welcoming', () => {
    test('set-prefix upserts, invalidates cache, rejects bad prefixes', async () => {
        const { ctx, sent } = makeCtx({ options: { new_prefix: '??' } });
        await setPrefix.execute(ctx);
        expect(db.prefixUpdate).toHaveBeenCalledWith(
            { Guild: 'guild-1' },
            { Prefix: '??' },
            { upsert: true, new: true },
        );
        expect(ctx.client.prefixCache.has('guild-1')).toBe(false);
        expect(sent[0]).toContain('**??**');

        for (const prefix of ['', 'toolong!', 'a b']) {
            const bad = makeCtx({ options: { new_prefix: prefix } });
            await setPrefix.execute(bad.ctx);
            expect(bad.replies[0]).toContain('at most 5 characters');
        }
        expect(db.prefixUpdate).toHaveBeenCalledTimes(1);
    });

    test('reset-prefix deletes and invalidates cache', async () => {
        const { ctx, sent } = makeCtx({});
        await resetPrefix.execute(ctx);
        expect(db.prefixDelete).toHaveBeenCalledWith({ Guild: 'guild-1' });
        expect(ctx.client.prefixCache.has('guild-1')).toBe(false);
        expect(sent[0]).toContain('reset');
    });

    test('set-welcome stores a text channel and rejects non-text channels', async () => {
        const { ctx, replies } = makeCtx({ options: { channel: 'channel-1' } });
        await setWelcome.execute(ctx);
        expect(db.welcomeUpdate).toHaveBeenCalledWith(
            { Guild: 'guild-1' },
            { Channel: 'channel-1' },
            { upsert: true, new: true },
        );
        expect(replies[0]).toContain('<#channel-1>');

        const bad = makeCtx({ options: { channel: 'missing' } });
        await setWelcome.execute(bad.ctx);
        expect(bad.replies[0]).toContain('mention a text channel');
    });

    test('check-welcome covers unset, stored, and deleted channel states', async () => {
        const unset = makeCtx({});
        await checkWelcome.execute(unset.ctx);
        expect(unset.replies[0]).toContain('no welcome channel');

        db.welcomeFind.mockResolvedValue({ Channel: 'channel-1' });
        const stored = makeCtx({});
        await checkWelcome.execute(stored.ctx);
        expect(stored.replies[0]).toContain('<#channel-1>');

        db.welcomeFind.mockResolvedValue({ Channel: 'gone' });
        const gone = makeCtx({});
        await checkWelcome.execute(gone.ctx);
        expect(gone.replies[0]).toContain('no longer exists');
    });

    test('remove-welcome deletes the stored channel', async () => {
        const { ctx, replies } = makeCtx({});
        await removeWelcome.execute(ctx);
        expect(db.welcomeDelete).toHaveBeenCalledWith({ Guild: 'guild-1' });
        expect(replies[0]).toContain('Successfully removed');
    });
});

describe('levelling', () => {
    test('rank replies with a card when XP exists, explains when it does not', async () => {
        db.fetchLevel.mockResolvedValue({ xp: 250, level: 1 });
        const { ctx, replies } = makeCtx({});
        await rank.execute(ctx);
        const files = (replies[0] as { files: unknown[] }).files;
        expect(files).toHaveLength(1);

        db.fetchLevel.mockResolvedValue(null);
        const empty = makeCtx({});
        await rank.execute(empty.ctx);
        expect(empty.replies[0]).toContain('has no XP yet');
    });

    test('leaderboard lists entries in order and handles an empty guild', async () => {
        db.leaderboard.mockResolvedValue([
            { userId: '111', xp: 900, level: 3 },
            { userId: '222', xp: 100, level: 1 },
        ]);
        const { ctx, sent } = makeCtx({});
        await leaderboardCmd.execute(ctx);
        const description = embedOf(sent[0]).description as string;
        expect(description).toContain('**1**. user111#0001');
        expect(description).toContain('**XP**: 900');
        expect(description.indexOf('user111')).toBeLessThan(description.indexOf('user222'));

        db.leaderboard.mockResolvedValue([]);
        const empty = makeCtx({});
        await leaderboardCmd.execute(empty.ctx);
        expect(empty.replies[0]).toContain("doesn't have a leaderboard");
    });
});

describe('search with mocked fetch', () => {
    const fetchJson = (body: unknown, ok = true) =>
        mock(async () => ({ ok, status: ok ? 200 : 404, json: async () => body }));

    test('github renders the profile embed and reports unknown users', async () => {
        globalThis.fetch = fetchJson({
            login: 'azukashi',
            name: 'Azu',
            html_url: 'https://github.com/azukashi',
            avatar_url: 'https://example.com/a.png',
            bio: 'hi',
            location: null,
            email: null,
            blog: '',
            created_at: '2020-01-01T00:00:00Z',
            followers: 10,
            following: 2,
        }) as unknown as typeof fetch;
        const { ctx, sent } = makeCtx({ options: { username: 'azukashi' } });
        await github.execute(ctx);
        expect(embedOf(sent[0]).title).toBe('Azu');
        expect(JSON.stringify(embedOf(sent[0]).fields)).toContain('"value":"10"');

        globalThis.fetch = fetchJson({}, false) as unknown as typeof fetch;
        const missing = makeCtx({ options: { username: 'nope' } });
        await github.execute(missing.ctx);
        expect(missing.replies[0]).toContain('not found');
    });

    test('urban renders the first definition and handles no results', async () => {
        globalThis.fetch = fetchJson({
            list: [
                {
                    word: 'yeet',
                    permalink: 'https://example.com/yeet',
                    definition: 'to throw',
                    example: 'yeet it',
                    thumbs_up: 5,
                    thumbs_down: 1,
                },
            ],
        }) as unknown as typeof fetch;
        const { ctx, sent } = makeCtx({ options: { query: 'yeet' } });
        await urban.execute(ctx);
        expect(embedOf(sent[0]).title).toBe('yeet');
        expect(JSON.stringify(embedOf(sent[0]).fields)).toContain('to throw');

        globalThis.fetch = fetchJson({ list: [] }) as unknown as typeof fetch;
        const empty = makeCtx({ options: { query: 'zzzz' } });
        await urban.execute(empty.ctx);
        expect(empty.replies[0]).toContain('No definition');
    });

    test('wikipedia renders the summary and handles missing pages', async () => {
        globalThis.fetch = fetchJson({
            title: 'Bun',
            extract: 'A runtime.',
            content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Bun' } },
        }) as unknown as typeof fetch;
        const { ctx, sent } = makeCtx({ options: { query: 'Bun' } });
        await wikipedia.execute(ctx);
        expect(embedOf(sent[0]).title).toContain('Bun');
        expect(embedOf(sent[0]).description).toContain('A runtime.');

        globalThis.fetch = fetchJson({ title: 'Not found.' }) as unknown as typeof fetch;
        const missing = makeCtx({ options: { query: 'zzzz' } });
        await wikipedia.execute(missing.ctx);
        expect((missing.sent[0] as { content: string }).content).toContain('Page not found');
    });
});

describe('fun and utility', () => {
    test('8ball echoes the question with an answer, requires a question', async () => {
        const { ctx, sent } = makeCtx({ options: { question: 'Will it rain?' } });
        await eightBall.execute(ctx);
        const fields = JSON.stringify(embedOf(sent[0]).fields);
        expect(fields).toContain('Will it rain?');
        expect(fields).toContain('8ball says');

        const empty = makeCtx({});
        await eightBall.execute(empty.ctx);
        expect(empty.replies[0]).toContain('specify a question');
    });

    test('hug fetches an image for another user and refuses self-hugs', async () => {
        globalThis.fetch = mock(async () => ({
            ok: true,
            json: async () => ({ results: [{ url: 'https://example.com/hug.gif' }] }),
        })) as unknown as typeof fetch;
        const { ctx, sent } = makeCtx({ options: { user: 'friend-1' } });
        await hug.execute(ctx);
        expect(embedOf(sent[0]).title).toContain('hugged userfriend-1');
        expect((embedOf(sent[0]).image as { url: string }).url).toBe('https://example.com/hug.gif');

        const self = makeCtx({ options: { user: 'mod-1' } });
        await hug.execute(self.ctx);
        expect(self.replies[0]).toContain("can't hug yourself");
    });

    test('say echoes with mentions disabled and truncates to 2000 chars', async () => {
        const { ctx, sent } = makeCtx({ options: { text: '@everyone hello' } });
        await say.execute(ctx);
        expect(sent[0]).toEqual({ content: '@everyone hello', allowedMentions: { parse: [] } });

        const long = makeCtx({ options: { text: 'x'.repeat(2500) } });
        await say.execute(long.ctx);
        expect((long.sent[0] as { content: string }).content).toHaveLength(2000);
    });

    test('emojify converts letters and digits, mentions disabled', async () => {
        const { ctx, sent } = makeCtx({ options: { text: 'hi 2' } });
        await emojify.execute(ctx);
        const payload = sent[0] as { content: string; allowedMentions: unknown };
        expect(payload.content).toContain('🇭');
        expect(payload.content).toContain('🇮');
        expect(payload.content).toContain('2️⃣');
        expect(payload.allowedMentions).toEqual({ parse: [] });
    });
});

describe('guild info', () => {
    test('serverinfo reports name, counts, and roles', async () => {
        const { ctx, sent } = makeCtx({});
        await serverinfo.execute(ctx);
        const embed = embedOf(sent[0]);
        expect(embed.title).toBe('Test Guild');
        const fields = JSON.stringify(embed.fields);
        expect(fields).toContain('Members: 42');
        expect(fields).toContain('<@owner-1>');
        expect(fields).toContain('Roles [1]');
    });

    test('channelinfo describes the mentioned channel, requires one', async () => {
        const { ctx, sent } = makeCtx({ options: { channel: 'channel-1' } });
        await channelinfo.execute(ctx);
        const embed = embedOf(sent[0]);
        expect(embed.description).toContain('<#channel-1>');
        expect(JSON.stringify(embed.fields)).toContain('Text Channel');

        const missing = makeCtx({});
        await channelinfo.execute(missing.ctx);
        expect(missing.replies[0]).toContain('mention a channel');
    });
});
