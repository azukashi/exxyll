import { Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'invite',
    description: 'Invite me to your server',
    category: 'Info',
    emoji: '➕',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const embed = new EmbedBuilder()
            .setColor(Colors.Blue)
            .setThumbnail(ctx.client.user!.displayAvatarURL({ size: 256 }))
            .setTitle('Invite me to your server!')
            .setDescription(
                `[Invite and authorize](https://discord.com/oauth2/authorize?client_id=${ctx.client.user!.id}&permissions=1077226614&scope=bot%20applications.commands) | [Join support server](https://discord.gg/j2MfuWySfD)\n\n[Vote at Top.gg](https://top.gg/bot/${ctx.client.user!.id})`,
            )
            .setFooter({ text: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() });
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
