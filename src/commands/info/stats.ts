import { EmbedBuilder, PermissionFlagsBits, version } from 'discord.js';
import os from 'node:os';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';

const command: Command = {
    name: 'stats',
    description: 'Returns bot status',
    category: 'info',
    aliases: ['bot-status', 'status'],
    emoji: '📊',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const { client } = ctx;
        const core = os.cpus()[0];
        const uptime = client.uptime ?? 0;
        const embed = new EmbedBuilder()
            .setTitle('Exxyll Stats')
            .setThumbnail(client.user!.displayAvatarURL({ size: 512, extension: 'png' }))
            .setColor(ctx.guild.members.me?.displayHexColor ?? embedColors.accent)
            .addFields(
                {
                    name: ':robot: General',
                    value: [
                        `**❯ Client:** ${client.user!.tag} (${client.user!.id})`,
                        `**❯ Commands:** ${client.commands.size}`,
                        `**❯ Servers:** ${client.guilds.cache.size.toLocaleString()}`,
                        `**❯ Users:** ${client.guilds.cache.reduce((a, b) => a + b.memberCount, 0).toLocaleString()}`,
                        `**❯ Channels:** ${client.channels.cache.size.toLocaleString()}`,
                        `**❯ Creation date:** ${client.user!.createdAt.toUTCString()}`,
                        `**❯ Node.js:** ${process.version}`,
                        `**❯ Discord.js:** v${version}`,
                        `**❯ Uptime:** ${Math.floor(uptime / 3600000)}h ${Math.floor(uptime / 60000) % 60}m ${Math.floor(uptime / 1000) % 60}s`,
                    ].join('\n'),
                },
                {
                    name: ':computer: System',
                    value: `**❯ Platform:** ${process.platform}\n**❯ System uptime:** ${Math.floor(os.uptime() / 3600)}h\n**❯ CPU:** ${os.cpus().length} cores, ${core?.model ?? 'unknown'} @ ${core?.speed ?? 0} MHz`,
                },
                { name: ':signal_strength: Network', value: `**❯ Latency:** ${client.ws.ping} ms` },
            )
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
