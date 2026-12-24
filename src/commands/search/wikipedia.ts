import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

interface WikipediaSummary {
    title?: string;
    extract?: string;
    content_urls?: { desktop: { page: string } };
    thumbnail?: { source: string };
}

const command: Command = {
    name: 'wikipedia',
    aliases: ['wiki'],
    description: 'Search something to Wikipedia',
    category: 'Search',
    emoji: '📔',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'query',
            description: 'Query to search',
            required: true,
        },
    ],
    async execute(ctx) {
        const query = textOption(ctx, 'query');
        if (!query) return ctx.reply('Please specify a query to search!');
        const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`, {
            signal: AbortSignal.timeout(8000),
        }).catch(() => undefined);
        const body = (await response?.json().catch(() => undefined)) as WikipediaSummary | undefined;
        if (!body?.title || body.title === 'Not found.' || !body.extract || !body.content_urls) {
            return ctx.send({ content: 'Error! Page not found... :x:' });
        }
        const embed = new EmbedBuilder()
            .setTitle(`🌐 ${body.title}`)
            .setDescription(`** ${body.extract.slice(0, 4090)} **`)
            .addFields({
                name: 'More info',
                value: `**[Click Here](${body.content_urls.desktop.page})**`,
                inline: true,
            })
            .setFooter({
                text: `Wikipedia search | Command request by ${ctx.user.tag}`,
                iconURL: ctx.user.displayAvatarURL(),
            })
            .setColor('Blue');
        if (body.thumbnail) embed.setThumbnail(body.thumbnail.source);
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
