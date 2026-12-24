import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

interface JikanAnime {
    data?: {
        title: string;
        url: string;
        images: { jpg: { image_url: string } };
        synopsis: string | null;
        type: string | null;
        episodes: number | null;
        score: number | null;
        aired?: { from: string | null };
        rating: string | null;
    }[];
}

const command: Command = {
    name: 'anime',
    aliases: ['anime-search', 'search-anime'],
    description: 'Search details of anime',
    category: 'Fun',
    emoji: '<a:Peepo_WatchAnime:879957966797828187>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'title',
            description: 'Title of the anime',
            required: true,
        },
    ],
    async execute(ctx) {
        const query = (ctx.options.get('title') as string | undefined) ?? ctx.args.join(' ');
        if (!query) return ctx.reply('Please specify a title to search!');
        try {
            const url = new URL('https://api.jikan.moe/v4/anime');
            url.searchParams.set('q', query);
            url.searchParams.set('limit', '1');
            const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
            const body = (await response.json()) as JikanAnime;
            const anime = body.data?.[0];
            if (!anime) throw new Error('No results found');
            const releaseDate = anime.aired?.from
                ? new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'short' }).format(
                      new Date(anime.aired.from),
                  )
                : 'Unknown';
            const embed = new EmbedBuilder()
                .setTitle(anime.title)
                .setURL(anime.url)
                .setThumbnail(anime.images.jpg.image_url)
                .setDescription(anime.synopsis || 'No synopsis available.')
                .addFields(
                    { name: 'Type', value: anime.type || 'Unknown' },
                    { name: 'Total episode', value: `${anime.episodes ?? 'Unknown'}` },
                    { name: 'Ratings (on MAL)', value: `${anime.score ?? 'Unknown'}` },
                    { name: 'Release date', value: releaseDate },
                    { name: 'Rate', value: anime.rating || 'Unknown' },
                )
                .setColor('#800080')
                .setFooter({ text: `Requested by : ${ctx.user.tag}`, iconURL: ctx.user.displayAvatarURL() });
            return ctx.send({ embeds: [embed] });
        } catch (err) {
            console.log(err);
            const embed = new EmbedBuilder()
                .setDescription(`:x: | Not Found!\n\n\`\`\`js\n${err}\n\`\`\``)
                .setColor('Red');
            return ctx.send({ embeds: [embed] });
        }
    },
};

export default command;
