import { Colors, EmbedBuilder, UserContextMenuCommandInteraction } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'Avatar',
    description: "Show the target user's avatar",
    category: 'context',
    slash: true,
    prefix: false,
    contextMenu: 'USER',
    async execute(ctx) {
        const interaction = ctx.interaction;
        const target = interaction instanceof UserContextMenuCommandInteraction ? interaction.targetUser : ctx.user;
        const embed = new EmbedBuilder()
            .setTitle(`${target.username}'s Avatar`)
            .setImage(target.displayAvatarURL({ size: 1024 }))
            .setColor(Colors.Blue)
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
