import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';

const command: Command = {
    name: 'emojilist',
    description: 'List all emojis in this server',
    category: 'Guild',
    aliases: ['emojis'],
    emoji: '<:add_reaction:863214931599818783>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const animated = ctx.guild.emojis.cache.filter(emoji => emoji.animated);
        const standard = ctx.guild.emojis.cache.filter(emoji => !emoji.animated);
        const list = (emojis: typeof animated) => emojis.map(emoji => emoji.toString()).join('') || 'None';
        const description = `**Animated [${animated.size}]**:\n${list(animated)}\n\n**Standard [${standard.size}]**:\n${list(standard)}`;
        const embed = new EmbedBuilder()
            .setTitle(`😀 Emojis of ${ctx.guild.name}`)
            .setColor(embedColors.accent)
            .setThumbnail(ctx.guild.iconURL({ extension: 'png', size: 512 }))
            .setDescription(description.length > 4096 ? `${description.slice(0, 4093)}...` : description)
            .setFooter({
                text: `Emoji list | Requested by ${ctx.user.tag}`,
                iconURL: ctx.user.displayAvatarURL({ extension: 'png' }),
            });
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
