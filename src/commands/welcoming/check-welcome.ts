import { PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import WelcomeChannel from '../../models/WelcomeChannel';

const command: Command = {
    name: 'check-welcome',
    description: 'Check where the welcome system is enabled',
    category: 'Welcoming',
    aliases: ['check-welcoming'],
    emoji: '🤔',
    userPermissions: [PermissionFlagsBits.ManageGuild],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const data = await WelcomeChannel.findOne({ Guild: ctx.guild.id });
        if (!data) return ctx.reply('This server has no welcome channel set.');
        const channel = ctx.guild.channels.cache.get(data.Channel);
        if (!channel) return ctx.reply('The stored welcome channel no longer exists. Set a new one with set-welcome.');
        return ctx.reply(
            `The welcome channel is <#${channel.id}>.\n\nI will send a welcome message there when someone joins this server.`,
        );
    },
};

export default command;
