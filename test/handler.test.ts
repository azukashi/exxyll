import { expect, test } from 'bun:test';
import { Collection, PermissionFlagsBits, PermissionsBitField } from 'discord.js';
import { loadCommands, runCommand } from '../src/handler';
import type { Command, CommandContext, ExxyllClient } from '../src/types';

test('loadCommands registers every unified command once', async () => {
    const client = { commands: new Collection(), aliases: new Collection() } as unknown as ExxyllClient;
    await loadCommands(client);
    expect(client.commands.size).toBe(68);
    expect(client.commands.has('ban')).toBe(true);
    expect(client.commands.has('help')).toBe(true);
    expect(client.aliases.get('meme')).toBe('memes');
});

test('runCommand checks permissions before execute', async () => {
    let executed = false;
    let reply = '';
    const command: Command = {
        name: 'test',
        description: 'test',
        category: 'Test',
        userPermissions: [PermissionFlagsBits.BanMembers],
        execute: async () => {
            executed = true;
        },
    };
    const ctx = {
        member: { permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]) },
        guild: { members: { me: { permissions: new PermissionsBitField([PermissionFlagsBits.Administrator]) } } },
        reply: async (payload: { content: string }) => {
            reply = payload.content;
        },
    } as unknown as CommandContext;
    await runCommand(command, ctx);
    expect(executed).toBe(false);
    expect(reply).toMatch(/BanMembers/);
});
