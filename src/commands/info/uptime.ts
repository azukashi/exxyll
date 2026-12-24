import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'uptime',
    description: "Returns information about Exxyll's uptime",
    category: 'info',
    emoji: '🕘',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const uptime = ctx.client.uptime ?? 0;
        const pretty = `${Math.floor(uptime / 86400000)}d ${Math.floor(uptime / 3600000) % 24}h ${Math.floor(uptime / 60000) % 60}m ${Math.floor(uptime / 1000) % 60}s`;
        const embed = new EmbedBuilder()
            .setTitle('🕘 Uptime')
            .setDescription(`\`\`\`yml\nStatus : Online\nUptime : ${pretty}\n\`\`\``)
            .setColor(ctx.guild.members.me?.displayHexColor ?? '#5865F2');
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
