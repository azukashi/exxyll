import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

interface JikanManga {
    data?: {
        title: string;
        url: string;
        images: { jpg: { image_url: string } };
        synopsis: string | null;
        type: string | null;
        chapters: number | null;
        volumes: number | null;
        score: number | null;
        published?: { from: string | null };
    }[];
}

const command: Command = {
    name: 'manga',
    description: 'Search details of manga',
    category: 'Fun',
    emoji: ':book:',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'title',
            description: 'Title of the manga',
            required: true,
        },
    ],
    async execute(ctx) {
        const query = (ctx.options.get('title') as string | undefined) ?? ctx.args.join(' ');
        if (!query) return ctx.reply('Please specify a title to search!');
        try {
            const url = new URL('https://api.jikan.moe/v4/manga');
            url.searchParams.set('q', query);
            url.searchParams.set('limit', '1');
            const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
            const body = (await response.json()) as JikanManga;
            const manga = body.data?.[0];
            if (!manga) throw new Error('No results found');
            const releaseDate = manga.published?.from
                ? new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'short' }).format(
                      new Date(manga.published.from),
                  )
                : 'Unknown';
            const embed = new EmbedBuilder()
                .setTitle(manga.title)
                .setURL(manga.url)
                .setThumbnail(manga.images.jpg.image_url)
                .setDescription(manga.synopsis || 'No synopsis available.')
                .addFields(
                    { name: 'Type', value: manga.type || 'Unknown' },
                    { name: 'Total chapters', value: `${manga.chapters ?? 'Unknown'}` },
                    { name: 'Total volumes', value: `${manga.volumes ?? 'Unknown'}` },
                    { name: 'Ratings (on MAL)', value: `${manga.score ?? 'Unknown'}` },
                    { name: 'Release date', value: releaseDate },
                )
                .setColor('#800080')
                .setFooter({ text: `Requested by ${ctx.user.tag}`, iconURL: ctx.user.displayAvatarURL() });
            return ctx.send({ embeds: [embed] });
        } catch (err) {
            const embed = new EmbedBuilder()
                .setDescription(`<:tickNo:863367014092898314> | That manga isn't found!\n\n\`\`\`js\n${err}\n\`\`\``)
                .setColor('Red');
            return ctx.send({ embeds: [embed] });
        }
    },
};

export default command;
