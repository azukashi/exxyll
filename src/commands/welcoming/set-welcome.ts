import { ApplicationCommandOptionType, ChannelType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import WelcomeChannel from '../../models/WelcomeChannel';

const command: Command = {
    name: 'set-welcome',
    description: 'Set the welcome channel',
    category: 'Welcoming',
    aliases: ['set-welcoming'],
    emoji: '➕',
    userPermissions: [PermissionFlagsBits.ManageGuild],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.Channel,
            name: 'channel',
            description: 'Text channel to send welcome messages in',
            required: true,
            channelTypes: [ChannelType.GuildText],
        },
    ],
    async execute(ctx) {
        const channelId = ctx.options.get('channel');
        const channel =
            ctx.message?.mentions.channels.first() ??
            (typeof channelId === 'string' ? ctx.guild.channels.cache.get(channelId) : undefined);
        if (!channel || channel.type !== ChannelType.GuildText) {
            return ctx.reply('Please mention a text channel.');
        }
        try {
            await WelcomeChannel.findOneAndUpdate(
                { Guild: ctx.guild.id },
                { Channel: channel.id },
                { upsert: true, new: true },
            );
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not save that welcome channel. Try again later.');
        }
        return ctx.reply(`<#${channel.id}> has been set as the welcome channel.`);
    },
};

export default command;
