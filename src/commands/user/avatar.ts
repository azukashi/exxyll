import { ApplicationCommandOptionType, Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { resolveTarget } from '../../libs/context';

const command: Command = {
    name: 'avatar',
    description: "Show a user's avatar",
    category: 'User',
    aliases: ['pfp'],
    emoji: '👤',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.User,
            name: 'user',
            description: 'Target user (optional)',
            required: false,
        },
    ],
    async execute(ctx) {
        const { user } = await resolveTarget(ctx);
        const embed = new EmbedBuilder()
            .setTitle(`${user.username}'s avatar`)
            .setDescription(
                `[PNG](${user.displayAvatarURL({ extension: 'png' })}) | [JPG](${user.displayAvatarURL({ extension: 'jpg' })}) | [WEBP](${user.displayAvatarURL({ extension: 'webp' })})`,
            )
            .setImage(user.displayAvatarURL({ size: 512 }))
            .setColor(Colors.Blue);
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
