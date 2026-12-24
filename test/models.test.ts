import { describe, expect, test } from 'bun:test';
import { Level } from '../src/models/Level';
import { Prefix } from '../src/models/Prefix';
import { Reminder } from '../src/models/Reminder';
import { WelcomeChannel } from '../src/models/WelcomeChannel';

describe('mongoose models', () => {
    test('keep the legacy model names so existing collections are reused', () => {
        expect(Prefix.modelName).toBe('prefix');
        expect(WelcomeChannel.modelName).toBe('welcome-channel');
        expect(Level.modelName).toBe('level');
        expect(Reminder.modelName).toBe('reminder');
    });

    test('prefix and welcome channel are unique per guild', () => {
        expect(Prefix.schema.path('Guild')?.options.unique).toBe(true);
        expect(Prefix.schema.path('Guild')?.options.required).toBe(true);
        expect(WelcomeChannel.schema.path('Guild')?.options.unique).toBe(true);
        expect(WelcomeChannel.schema.path('Channel')?.options.required).toBe(true);
    });

    test('level has a compound unique index on user and guild', () => {
        const indexes = Level.schema.indexes() as unknown as Array<[Record<string, unknown>, { unique?: boolean }]>;
        const compound = indexes.find(([fields]) => 'userId' in fields && 'guildId' in fields);
        expect(compound).toBeDefined();
        expect(compound![1].unique).toBe(true);
        expect(Level.schema.path('xp')?.options.default).toBe(0);
        expect(Level.schema.path('level')?.options.default).toBe(0);
    });

    test('reminder stores everything needed to deliver after a restart', () => {
        for (const path of ['userId', 'guildId', 'channelId', 'text', 'remindAt']) {
            expect(Reminder.schema.path(path), path).toBeDefined();
            expect(Reminder.schema.path(path)?.options.required, path).toBe(true);
        }
        expect(Reminder.schema.path('remindAt')?.instance).toBe('Date');
        expect(Reminder.schema.path('remindAt')?.options.index).toBe(true);
    });

    test('documents validate without a database connection', async () => {
        await expect(new Prefix({ Guild: '1', Prefix: '!' }).validate()).resolves.toBeUndefined();
        await expect(new Level({ userId: '1', guildId: '2' }).validate()).resolves.toBeUndefined();
        await expect(new Prefix({ Guild: '1' }).validate()).rejects.toThrow();
        await expect(
            new Reminder({ userId: '1', guildId: '2', channelId: '3', text: 'hi' }).validate(),
        ).rejects.toThrow();
    });
});
