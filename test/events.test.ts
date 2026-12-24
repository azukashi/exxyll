import { describe, expect, test } from 'bun:test';
import { Events } from 'discord.js';
import { register as registerOnKick } from '../src/events/onKick';
import { register as registerQotd } from '../src/events/qotd';
import { register as registerReactions } from '../src/events/reactions';
import { register as registerReady } from '../src/events/ready';
import { register as registerWelcomer } from '../src/events/welcomer';
import type { ExxyllClient } from '../src/types';

const fakeClient = () => {
    const on: string[] = [];
    const once: string[] = [];
    const client = {
        on: (event: string) => on.push(event),
        once: (event: string) => once.push(event),
    } as unknown as ExxyllClient;
    return { client, on, once };
};

describe('event registration', () => {
    test('welcomer listens for members joining', () => {
        const { client, on } = fakeClient();
        registerWelcomer(client);
        expect(on).toEqual([Events.GuildMemberAdd]);
    });

    test('ready runs once on client ready', () => {
        const { client, on, once } = fakeClient();
        registerReady(client);
        expect(once).toEqual([Events.ClientReady]);
        expect(on).toEqual([]);
    });

    test('reactions and qotd listen for messages', () => {
        const reactions = fakeClient();
        registerReactions(reactions.client);
        expect(reactions.on).toContain(Events.MessageCreate);

        const qotd = fakeClient();
        registerQotd(qotd.client);
        expect(qotd.on).toContain(Events.MessageCreate);
    });

    test('onKick listens for the bot leaving a guild', () => {
        const { client, on } = fakeClient();
        registerOnKick(client);
        expect(on).toEqual([Events.GuildDelete]);
    });
});
