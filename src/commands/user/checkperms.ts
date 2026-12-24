import { ApplicationCommandOptionType, Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { resolveTarget } from '../../libs/context';

const command: Command = {
    name: 'checkperms',
    description: 'Check user permissions in this guild and channel',
    category: 'User',
    aliases: ['userperms'],
    emoji: '✅',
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
        const { member } = await resolveTarget(ctx);
        if (!member) return ctx.reply('❌ User not found in this server.');
        const server = member.permissions.serialize();
        const channel = ctx.channel.isDMBased() ? server : (ctx.channel.permissionsFor(member)?.serialize() ?? server);
        const rows = (Object.keys(server) as (keyof typeof server)[]).map(
            perm =>
                `${server[perm] ? '✅' : '❌'} | ${channel[perm] ? '✅' : '❌'} | ${perm.replace(/([A-Z])/g, ' $1').trim()}`,
        );
        const embed = new EmbedBuilder()
            .setColor(member.displayColor || Colors.Grey)
            .setTitle(`${member.displayName}'s Permissions`)
            .setFooter({ text: `Requested by ${ctx.user.tag}`, iconURL: ctx.user.displayAvatarURL() })
            .setDescription(
                [
                    '♨️ - This server',
                    '#️⃣ - Current channel',
                    '```properties',
                    '♨️ | #️⃣ | Permission',
                    ...rows,
                    '```',
                ].join('\n'),
            );
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
