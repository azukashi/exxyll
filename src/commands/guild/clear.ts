import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'clear',
    description: 'Clear and delete messages',
    category: 'Guild',
    aliases: ['cls', 'purge'],
    emoji: '🧹',
    userPermissions: [PermissionFlagsBits.ManageMessages],
    botPermissions: [PermissionFlagsBits.ManageMessages],
    options: [
        {
            type: ApplicationCommandOptionType.Integer,
            name: 'amount',
            description: 'How many messages to clear (2 to 100)',
            required: true,
            minValue: 2,
            maxValue: 100,
        },
    ],
    async execute(ctx) {
        const amount = Number(ctx.options.get('amount') ?? ctx.args[0]);
        if (!Number.isInteger(amount) || amount < 2 || amount > 100) {
            return ctx.reply('Please enter a number of messages between 2 and 100.');
        }
        if (!('bulkDelete' in ctx.channel)) return ctx.reply('I cannot clear messages in this channel.');
        try {
            await ctx.message?.delete().catch(() => {});
            const deleted = await ctx.channel.bulkDelete(amount, true);
            const embed = new EmbedBuilder()
                .setColor('#00FFFF')
                .setDescription(`✅ Cleared **${deleted.size}**/**${amount}** messages.`);
            const sent = (await ctx.send({ embeds: [embed] })) as { delete?: () => Promise<unknown> } | undefined;
            if (sent?.delete) setTimeout(() => sent.delete?.().catch(() => {}), 4000);
        } catch (err) {
            console.log(err);
            return ctx.send('I could not clear those messages. Messages older than 14 days cannot be bulk deleted.');
        }
    },
};

export default command;
