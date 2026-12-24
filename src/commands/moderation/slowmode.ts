import { ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const units: Record<string, { seconds: number; label: string }> = {
    s: { seconds: 1, label: 'second' },
    min: { seconds: 60, label: 'minute' },
    h: { seconds: 3600, label: 'hour' },
};

const command: Command = {
    name: 'slowmode',
    description: 'Set slowmode for this channel',
    category: 'Moderation',
    aliases: ['set-slowmode'],
    emoji: '⏳',
    userPermissions: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'duration',
            description: 'Slowmode duration, for example 5s, 2min, or 1h. Use 0s to turn it off',
            required: true,
        },
    ],
    async execute(ctx) {
        const input = String(ctx.options.get('duration') ?? ctx.args[0] ?? '').toLowerCase();
        const match = input.match(/^(\d+)(s|min|h)$/);
        if (!match) return ctx.reply('Use seconds (s), minutes (min), or hours (h), for example `5s`.');
        const amount = Number(match[1]);
        const unit = units[match[2]];
        const seconds = amount * unit.seconds;
        if (seconds > 21600) return ctx.reply('Slowmode cannot be longer than 6 hours.');
        if (!('setRateLimitPerUser' in ctx.channel)) return ctx.reply('Slowmode is not available in this channel.');
        try {
            await ctx.channel.setRateLimitPerUser(seconds);
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not set slowmode. Check my permissions.');
        }
        if (seconds === 0) return ctx.send('Slowmode is now off.');
        return ctx.send(`Slowmode is now ${amount} ${unit.label}${amount === 1 ? '' : 's'}.`);
    },
};

export default command;
