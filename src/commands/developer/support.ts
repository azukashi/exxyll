import { Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'support',
    description: 'Support the developer by donating',
    category: 'developer',
    aliases: ['donate'],
    emoji: '💳',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const embed = new EmbedBuilder()
            .setTitle('Support the Developer!')
            .setDescription(
                'Support or donate to the developers to help keep this project alive!\n\n[Buy me a Coffee](https://ko-fi.com/gifaldyazkaa)',
            )
            .setFooter({ text: ctx.user.tag })
            .setColor(Colors.Blue)
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
