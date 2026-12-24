import { ChannelType, EmbedBuilder, PermissionFlagsBits, GuildVerificationLevel } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';

const command: Command = {
    name: 'serverinfo',
    description: 'Show information about this server',
    category: 'Guild',
    emoji: '🗂',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const { guild } = ctx;
        const roles = guild.roles.cache.filter(role => role.id !== guild.id).map(role => role.toString());
        const textChannels = guild.channels.cache.filter(channel => channel.type === ChannelType.GuildText).size;
        const voiceChannels = guild.channels.cache.filter(channel => channel.type === ChannelType.GuildVoice).size;
        const owner = await guild.fetchOwner().catch(() => null);
        const rolesValue =
            roles.length === 0
                ? 'None'
                : roles.length <= 15
                  ? roles.join(' | ')
                  : `${roles.slice(0, 15).join(' | ')} | \`+ ${roles.length - 15} roles...\``;

        const embed = new EmbedBuilder()
            .setTimestamp()
            .setTitle(guild.name)
            .setColor(embedColors.accent)
            .setThumbnail(guild.iconURL({ extension: 'png', size: 512 }))
            .addFields(
                {
                    name: 'General information',
                    value: `🪪 Name: ${guild.name}\n🆔 ID: ${guild.id}\n👑 Owner: ${owner ? `<@${owner.id}>` : 'Unknown'}`,
                },
                {
                    name: 'Counts',
                    value:
                        `👥 Members: ${guild.memberCount}\n🧻 Roles: ${roles.length}\n` +
                        `💬 Channels: ${textChannels + voiceChannels} total (Text: ${textChannels}, Voice: ${voiceChannels})\n` +
                        `😀 Emojis: ${guild.emojis.cache.size} (Regular: ${guild.emojis.cache.filter(e => !e.animated).size}, Animated: ${guild.emojis.cache.filter(e => e.animated).size})`,
                },
                {
                    name: 'Additional information',
                    value:
                        `📅 Created: <t:${Math.floor(guild.createdTimestamp / 1000)}:F>\n` +
                        `🚀 Boost tier: ${guild.premiumTier ? `Tier ${guild.premiumTier}` : 'None'}\n` +
                        `🔐 Verification level: ${GuildVerificationLevel[guild.verificationLevel]}\n` +
                        `🔗 Vanity URL: ${guild.vanityURLCode ? `https://discord.gg/${guild.vanityURLCode}` : 'No custom URL'}`,
                },
                { name: `Roles [${roles.length}]`, value: rolesValue },
            );
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
