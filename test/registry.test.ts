import { describe, expect, test } from 'bun:test';
import { readdirSync } from 'fs';
import { join } from 'path';
import { ApplicationCommandOptionType, ApplicationCommandType, Collection, PermissionsBitField } from 'discord.js';
import { loadCommands, registerSlashCommands } from '../src/handler';
import type { Command, ExxyllClient } from '../src/types';

const client = { commands: new Collection(), aliases: new Collection() } as unknown as ExxyllClient;
await loadCommands(client);
const commands: Command[] = [...client.commands.values()];

const slashCommands = () => commands.filter(command => command.slash !== false && !command.contextMenu);
const contextCommands = () => commands.filter(command => command.contextMenu);

describe('command registry', () => {
    test('loads every command file exactly once', () => {
        const root = join(import.meta.dir, '..', 'src', 'commands');
        const fileCount = readdirSync(root, { withFileTypes: true })
            .filter(entry => entry.isDirectory())
            .reduce(
                (total, entry) =>
                    total + readdirSync(join(root, entry.name)).filter(file => file.endsWith('.ts')).length,
                0,
            );
        expect(fileCount).toBe(68);
        expect(client.commands.size).toBe(fileCount);
    });

    test('command names are unique', () => {
        const names = commands.map(command => command.name);
        expect(new Set(names).size).toBe(names.length);
    });

    test('every command has a description, category and execute function', () => {
        for (const command of commands) {
            expect(command.description.length, command.name).toBeGreaterThan(0);
            expect(command.description.length, command.name).toBeLessThanOrEqual(100);
            expect(command.category.length, command.name).toBeGreaterThan(0);
            expect(typeof command.execute, command.name).toBe('function');
        }
    });

    test('aliases are unique, lowercase and never shadow a command name', () => {
        const seen = new Set<string>();
        for (const command of commands) {
            for (const alias of command.aliases ?? []) {
                expect(alias, command.name).toBe(alias.toLowerCase());
                expect(client.commands.has(alias), `${command.name} alias ${alias}`).toBe(false);
                expect(seen.has(alias), `duplicate alias ${alias}`).toBe(false);
                seen.add(alias);
            }
        }
        expect(client.aliases.size).toBe(seen.size);
    });

    test('every alias resolves to its command', () => {
        for (const command of commands) {
            for (const alias of command.aliases ?? []) {
                expect(client.aliases.get(alias)).toBe(command.name);
                expect(client.commands.get(client.aliases.get(alias)!)).toBe(command);
            }
        }
        expect(client.aliases.get('meme')).toBe('memes');
        expect(client.aliases.get('remindme')).toBe('remind');
    });

    test('permission metadata is valid bitfield input', () => {
        for (const command of commands) {
            for (const required of [command.userPermissions, command.botPermissions]) {
                if (required === undefined) continue;
                expect(Array.isArray(required), command.name).toBe(true);
                expect(() => new PermissionsBitField(required), command.name).not.toThrow();
            }
        }
    });

    test('owner commands are prefix-only and moderation commands declare permissions', () => {
        for (const name of ['eval', 'restart', 'terminal']) {
            const command = client.commands.get(name)!;
            expect(command.slash, name).toBe(false);
            expect(command.prefix, name).toBe(true);
        }
        for (const name of ['ban', 'kick', 'unban', 'lockdown', 'slowmode']) {
            const command = client.commands.get(name)!;
            expect(command.userPermissions?.length, name).toBeGreaterThan(0);
            expect(command.botPermissions?.length, name).toBeGreaterThan(0);
        }
    });

    test('context menu commands are slash-only with a valid type', () => {
        expect(contextCommands().length).toBeGreaterThan(0);
        for (const command of contextCommands()) {
            expect(['USER', 'MESSAGE'] as string[]).toContain(command.contextMenu!);
            expect(command.prefix, command.name).toBe(false);
            expect(command.name.length, command.name).toBeLessThanOrEqual(32);
        }
    });
});

describe('slash command definitions', () => {
    test('slash names are valid Discord command names', () => {
        for (const command of slashCommands()) {
            expect(command.name, command.name).toMatch(/^[-_'\p{L}\p{N}]{1,32}$/u);
            expect(command.name, command.name).toBe(command.name.toLowerCase());
        }
    });

    test('options are well-formed', () => {
        const validTypes = new Set(Object.values(ApplicationCommandOptionType));
        for (const command of slashCommands()) {
            const options = command.options ?? [];
            expect(options.length, command.name).toBeLessThanOrEqual(25);
            const optionNames = new Set<string>();
            let sawOptional = false;
            for (const option of options) {
                expect(option.name, command.name).toMatch(/^[-_'\p{L}\p{N}]{1,32}$/u);
                expect(option.name, command.name).toBe(option.name.toLowerCase());
                expect(optionNames.has(option.name), `${command.name}:${option.name}`).toBe(false);
                optionNames.add(option.name);
                expect(option.description.length, `${command.name}:${option.name}`).toBeGreaterThan(0);
                expect(option.description.length, `${command.name}:${option.name}`).toBeLessThanOrEqual(100);
                expect(validTypes.has(option.type), `${command.name}:${option.name}`).toBe(true);
                if ('required' in option && option.required) {
                    expect(sawOptional, `${command.name}:${option.name} required after optional`).toBe(false);
                } else {
                    sawOptional = true;
                }
                if ('choices' in option && option.choices) {
                    expect(option.choices.length, `${command.name}:${option.name}`).toBeLessThanOrEqual(25);
                    for (const choice of option.choices) {
                        expect(choice.name.length).toBeGreaterThan(0);
                        expect(String(choice.value).length).toBeLessThanOrEqual(100);
                    }
                }
            }
        }
    });

    test('registerSlashCommands sends chat-input and context commands, skipping prefix-only ones', async () => {
        let sent: Array<Record<string, unknown>> = [];
        const fakeClient = {
            commands: client.commands,
            aliases: client.aliases,
            application: {
                commands: {
                    set: async (data: Array<Record<string, unknown>>) => {
                        sent = data;
                    },
                },
            },
        } as unknown as ExxyllClient;

        await registerSlashCommands(fakeClient);

        const expected = commands.filter(command => command.slash !== false);
        expect(sent.length).toBe(expected.length);
        const byName = new Map(sent.map(entry => [entry.name as string, entry]));
        expect(byName.has('eval')).toBe(false);
        expect(byName.has('fishing-together')).toBe(false);
        expect(byName.get('ban')?.type).toBe(ApplicationCommandType.ChatInput);
        expect(byName.get('ban')?.defaultMemberPermissions).toBeDefined();
        for (const command of contextCommands()) {
            const entry = byName.get(command.name)!;
            expect(entry.type).toBe(
                command.contextMenu === 'USER' ? ApplicationCommandType.User : ApplicationCommandType.Message,
            );
            expect(entry.description).toBeUndefined();
            expect(entry.options).toBeUndefined();
        }
        for (const command of slashCommands()) {
            expect(byName.get(command.name)?.description).toBe(command.description);
        }
    });

    test('registerSlashCommands tolerates a client without an application', async () => {
        const fakeClient = { commands: client.commands, application: null } as unknown as ExxyllClient;
        await expect(registerSlashCommands(fakeClient)).resolves.toBeUndefined();
    });
});
