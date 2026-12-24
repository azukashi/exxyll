import { readdirSync } from 'fs';
import { join } from 'path';
import {
    ApplicationCommandType,
    Events,
    PermissionFlagsBits,
    PermissionsBitField,
    type ChatInputCommandInteraction,
    type ContextMenuCommandInteraction,
    type Message,
    type MessageCreateOptions,
} from 'discord.js';
import type { Command, CommandContext, ExxyllClient } from './types';
import { hasPermissions } from './libs/permissions';
import { appendXp } from './libs/levelling';
import { logError } from './libs/log';

const xpCooldowns = new Map<string, number>();

setInterval(() => {
    const now = Date.now();
    for (const [key, expiresAt] of xpCooldowns) if (expiresAt <= now) xpCooldowns.delete(key);
}, 300000).unref();

export async function loadCommands(client: ExxyllClient): Promise<void> {
    const root = join(import.meta.dir, 'commands');
    const paths: string[] = [];
    for (const category of readdirSync(root, { withFileTypes: true })) {
        if (!category.isDirectory()) continue;
        for (const file of readdirSync(join(root, category.name))) {
            if (file.endsWith('.js') || file.endsWith('.ts')) paths.push(join(root, category.name, file));
        }
    }
    const commands = await Promise.all(paths.map(async path => (await import(path)).default as Command));
    for (const command of commands) {
        if (!command?.name) continue;
        client.commands.set(command.name, command);
        for (const alias of command.aliases ?? []) client.aliases.set(alias, command.name);
    }
}

export async function registerSlashCommands(client: ExxyllClient): Promise<void> {
    const data = [...client.commands.values()]
        .filter(command => command.slash !== false)
        .map(command => ({
            name: command.name,
            description: command.contextMenu ? undefined : command.description,
            type:
                command.contextMenu === 'USER'
                    ? ApplicationCommandType.User
                    : command.contextMenu === 'MESSAGE'
                      ? ApplicationCommandType.Message
                      : ApplicationCommandType.ChatInput,
            options: command.contextMenu ? undefined : command.options,
            defaultMemberPermissions: command.userPermissions?.length
                ? new PermissionsBitField(command.userPermissions).bitfield
                : undefined,
        }));
    await client.application?.commands.set(data as never);
}

function denied(ctx: CommandContext, who: 'user' | 'bot', command: Command): Promise<unknown> {
    const needed = (who === 'user' ? command.userPermissions : command.botPermissions) ?? [
        PermissionFlagsBits.SendMessages,
    ];
    const names = new PermissionsBitField(needed).toArray().join(', ');
    return ctx.reply({
        content: who === 'user' ? `You need \`${names}\` permission.` : `I need \`${names}\` permission.`,
        allowedMentions: { parse: [] },
    } as MessageCreateOptions);
}

export async function runCommand(command: Command, ctx: CommandContext): Promise<void> {
    try {
        if (!hasPermissions(ctx.member, command.userPermissions)) {
            await denied(ctx, 'user', command);
            return;
        }
        if (!hasPermissions(ctx.guild.members.me, command.botPermissions)) {
            await denied(ctx, 'bot', command);
            return;
        }
        await command.execute(ctx);
    } catch (err) {
        logError('command', err, {
            command: command.name,
            guild: ctx.guild.id,
            user: ctx.user.id,
            surface: ctx.interaction ? 'slash' : 'prefix',
        });
        await ctx
            .reply({ content: 'Something went wrong while running that command.', allowedMentions: { parse: [] } })
            .catch(() => null);
    }
}

export function registerCommandHandlers(client: ExxyllClient): void {
    client.on(Events.MessageCreate, async (message: Message) => {
        if (message.author.bot || !message.guild || !message.member) return;
        const prefix = await client.prefix(message);
        if (!prefix || message.content.slice(0, prefix.length).toLowerCase() !== prefix.toLowerCase()) return;
        const [name, ...args] = message.content.slice(prefix.length).trim().split(/ +/);
        if (!name) return;
        const command =
            client.commands.get(name.toLowerCase()) ??
            client.commands.get(client.aliases.get(name.toLowerCase()) ?? '');
        if (!command || command.prefix === false || command.contextMenu) return;

        const ctx: CommandContext = {
            client,
            guild: message.guild,
            channel: message.channel,
            user: message.author,
            member: message.member,
            args,
            options: new Map(),
            message,
            reply: payload => message.reply(payload as never),
            send: payload => (message.channel as { send: (p: unknown) => Promise<unknown> }).send(payload),
        };

        const cooldownKey = `${message.guild.id}:${message.author.id}`;
        if ((xpCooldowns.get(cooldownKey) ?? 0) <= Date.now()) {
            xpCooldowns.set(cooldownKey, Date.now() + 60000);
            void appendXp(message.author.id, message.guild.id, Math.floor(Math.random() * 34) + 1).catch(err =>
                logError('xp', err, { guild: message.guild!.id, user: message.author.id }),
            );
        }
        await runCommand(command, ctx);
    });

    client.on(Events.InteractionCreate, async interaction => {
        if (!interaction.isChatInputCommand() && !interaction.isContextMenuCommand()) return;
        if (!interaction.guild || !interaction.member || !('permissions' in interaction.member)) return;
        const command = client.commands.get(interaction.commandName);
        if (!command) {
            await interaction
                .reply({ content: 'That command is not available.', ephemeral: true })
                .catch(err => logError('interaction', err, { command: interaction.commandName }));
            return;
        }
        const options = new Map<string, unknown>();
        if (interaction.isChatInputCommand()) {
            for (const option of interaction.options.data)
                options.set(option.name, option.value ?? option.user ?? option.channel ?? option.role);
        }
        try {
            await interaction.deferReply();
        } catch (err) {
            logError('interaction', err, { command: command.name, guild: interaction.guild.id });
            return;
        }
        const ctx: CommandContext = {
            client,
            guild: interaction.guild,
            channel: interaction.channel!,
            user: interaction.user,
            member: interaction.member as never,
            args: [...options.values()].map(value => String(value ?? '')),
            options,
            interaction: interaction as ChatInputCommandInteraction | ContextMenuCommandInteraction,
            reply: payload => interaction.followUp(payload as never),
            send: payload => interaction.followUp(payload as never),
        };
        await runCommand(command, ctx);
    });
}
