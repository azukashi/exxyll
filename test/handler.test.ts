import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Collection, PermissionFlagsBits, PermissionsBitField } from 'discord.js';
import { loadCommands, runCommand } from '../src/handler';
import type { Command, CommandContext, ExxyllClient } from '../src/types';

test('loadCommands registers every unified command once', () => {
    const client = { commands: new Collection(), aliases: new Collection() } as unknown as ExxyllClient;
    loadCommands(client);
    assert.equal(client.commands.size, 68);
    assert.ok(client.commands.has('ban'));
    assert.ok(client.commands.has('help'));
    assert.equal(client.aliases.get('meme'), 'memes');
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
    assert.equal(executed, false);
    assert.match(reply, /BanMembers/);
});
