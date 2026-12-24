import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'ping',
    description: 'Returns websocket ping latency',
    category: 'Info',
    emoji: '📶',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const embed = new EmbedBuilder()
            .setTitle('Pong!')
            .setDescription(`:signal_strength: Websocket latency: ${ctx.client.ws.ping} ms!`)
            .setColor('#800080');
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
