import { ApplicationCommandOptionType, Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { resolveTarget } from '../../libs/context';

const command: Command = {
    name: 'banner',
    description: 'Get and see a user banner',
    category: 'User',
    emoji: '🖼️',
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
        const { user: target } = await resolveTarget(ctx);
        const user = await target.fetch(true);
        const banner = user.bannerURL({ size: 1024 });
        if (banner) {
            const embed = new EmbedBuilder()
                .setTitle(`${user.username}'s banner`)
                .setImage(banner)
                .setColor(Colors.Blue);
            return ctx.send({ embeds: [embed] });
        }
        if (user.accentColor != null) {
            const embed = new EmbedBuilder()
                .setDescription(`${user.username} doesn't have a banner, but they do have an accent color!`)
                .setColor(user.accentColor);
            return ctx.send({ embeds: [embed] });
        }
        return ctx.reply(`${user.username} has no banner and no accent color.`);
    },
};
export default command;
