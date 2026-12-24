import { ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'unban',
    description: 'Unban a user from the server by their user ID',
    category: 'Moderation',
    aliases: ['unbonk'],
    emoji: '🔧',
    userPermissions: [PermissionFlagsBits.BanMembers, PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.BanMembers, PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'id',
            description: 'User ID to unban',
            required: true,
        },
    ],
    async execute(ctx) {
        const id = String(ctx.options.get('id') ?? ctx.args[0] ?? '').trim();
        if (!/^\d{17,20}$/.test(id)) return ctx.reply('Please send a valid user ID to unban.');
        const ban = await ctx.guild.bans.fetch(id).catch(() => null);
        if (!ban) return ctx.reply('That user is not banned.');
        try {
            await ctx.guild.members.unban(id);
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not unban that user. Check my permissions.');
        }
        return ctx.reply('Successfully removed that user from the banned members.');
    },
};

export default command;
