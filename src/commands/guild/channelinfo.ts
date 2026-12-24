import { ApplicationCommandOptionType, ChannelType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';

const typeNames: Partial<Record<ChannelType, string>> = {
    [ChannelType.GuildText]: 'Text Channel',
    [ChannelType.GuildVoice]: 'Voice Channel',
    [ChannelType.GuildAnnouncement]: 'Announcement Channel',
    [ChannelType.GuildStageVoice]: 'Stage Channel',
    [ChannelType.GuildForum]: 'Forum Channel',
    [ChannelType.PublicThread]: 'Public Thread',
    [ChannelType.PrivateThread]: 'Private Thread',
    [ChannelType.GuildCategory]: 'Category',
};

const command: Command = {
    name: 'channelinfo',
    description: 'Show information about a channel',
    category: 'Guild',
    aliases: ['channel'],
    emoji: '💬',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.Channel,
            name: 'channel',
            description: 'Channel to show information about',
            required: true,
        },
    ],
    async execute(ctx) {
        const channelId = ctx.options.get('channel');
        const channel =
            ctx.message?.mentions.channels.first() ??
            ctx.guild.channels.cache.get(typeof channelId === 'string' ? channelId : (ctx.args[0] ?? ''));
        if (!channel) return ctx.reply('Please mention a channel.');

        const embed = new EmbedBuilder()
            .setTitle('💬 Channel Information')
            .setColor(embedColors.accent)
            .setThumbnail(ctx.guild.iconURL({ extension: 'png' }))
            .setDescription(`Information about <#${channel.id}>`)
            .addFields(
                {
                    name: 'Created',
                    value: `<t:${Math.floor((channel.createdTimestamp ?? Date.now()) / 1000)}:R>`,
                    inline: true,
                },
                { name: 'Channel ID', value: channel.id, inline: true },
                { name: 'Channel type', value: typeNames[channel.type] ?? String(channel.type), inline: true },
            )
            .setFooter({
                text: `Channel Information | Requested by ${ctx.user.tag}`,
                iconURL: ctx.user.displayAvatarURL({ extension: 'png' }),
            });
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
