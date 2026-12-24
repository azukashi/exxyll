import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits, type APIEmbed } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'djs',
    description: 'Search for a class or property in the discord.js docs',
    category: 'info',
    emoji: '<:djs:849590909943414806>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        { type: ApplicationCommandOptionType.String, name: 'query', description: 'Text to search', required: true },
    ],
    async execute(ctx) {
        const query = textOption(ctx, 'query').trim();
        if (!query) return ctx.reply('Please specify a query to search!');
        const res = await fetch(`https://djsdocs.sorta.moe/v2/embed?src=stable&q=${encodeURIComponent(query)}`, {
            signal: AbortSignal.timeout(8000),
        });
        const body = (await res.json().catch(() => null)) as APIEmbed | null;
        if (!body?.title && !body?.description) return ctx.reply('No results found.');
        return ctx.send({ embeds: [EmbedBuilder.from(body)] });
    },
};
export default command;
