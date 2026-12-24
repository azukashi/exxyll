import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { leaderboard } from '../../utils/levelling';

const command: Command = {
    name: 'leaderboard',
    description: 'See the levelling leaderboard',
    category: 'Levelling',
    aliases: ['lb', 'levels'],
    emoji: '📊',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const entries = await leaderboard(ctx.guild.id, 10);
        if (entries.length < 1) return ctx.reply("This server doesn't have a leaderboard yet.");

        const lines = await Promise.all(
            entries.map(async (entry, index) => {
                const user = await ctx.client.users.fetch(entry.userId).catch(() => null);
                const name = user ? user.tag : `<@${entry.userId}>`;
                return `**${index + 1}**. ${name}\n**Level**: ${entry.level}\n**XP**: ${entry.xp.toLocaleString()}`;
            }),
        );
        const embed = new EmbedBuilder().setTitle('Leaderboard').setColor('#FFC0CB').setDescription(lines.join('\n\n'));
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
