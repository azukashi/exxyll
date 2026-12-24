import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { fetchJson } from '../../libs/http';
import { embedColors } from '../../libs/embed';

interface AniListAnime {
    title: { romaji: string };
    episodes: number | null;
    format: string | null;
    status: string | null;
    coverImage: { large: string };
}

const fetchAnime = async (id: number): Promise<AniListAnime> => {
    const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query: 'query ($id: Int) { Media(id: $id, type: ANIME) { title { romaji } episodes format status coverImage { large } } }',
            variables: { id },
        }),
        signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`AniList request failed with status ${response.status}`);
    const body = (await response.json()) as { data?: { Media?: AniListAnime } };
    if (!body.data?.Media) throw new Error('AniList returned no media');
    return body.data.Media;
};

interface TraceMoeResult {
    result?: { anilist: number; similarity: number; image: string }[];
}

const command: Command = {
    name: 'anime-src',
    aliases: ['anime-img-src', 'anime-image-search'],
    description: 'Search an Anime from Image',
    category: 'Search',
    emoji: '🔍',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: false,
    async execute(ctx) {
        const image = ctx.message?.attachments.first()?.url ?? ctx.args.join(' ');
        if (!image) {
            return ctx.reply(
                'Please send an image or image URL!\nExample: `anime-src https://gifaldyazka.is-a.dev/image/demo.png`\nor upload an image with `anime-src` caption.',
            );
        }
        try {
            const body = await fetchJson<TraceMoeResult>('https://api.trace.moe/search', {
                cutBorders: '',
                url: image,
            });
            const match = body.result?.[0];
            if (!match) throw new Error('No results found');
            const data = await fetchAnime(match.anilist);
            const embed = new EmbedBuilder()
                .setTitle('Got it!')
                .addFields(
                    { name: 'Title', value: data.title.romaji },
                    { name: 'Similarity', value: `${(match.similarity * 100).toFixed(2)}%` },
                    { name: 'Episodes', value: `${data.episodes ?? 'Unknown'}` },
                    { name: 'Type', value: data.format || 'Unknown' },
                    { name: 'Status', value: data.status || 'Unknown' },
                )
                .setThumbnail(data.coverImage.large)
                .setImage(match.image)
                .setFooter({ text: `Search request by ${ctx.user.username}` })
                .setTimestamp()
                .setColor('#800080');
            return ctx.send({ embeds: [embed] });
        } catch (err) {
            console.log(err);
            const embed = new EmbedBuilder()
                .setTitle(':x: Not found!')
                .setDescription(`Something went wrong. Maybe the result is not found.\n\`\`\`yml\n${err}\n\`\`\``)
                .setColor(embedColors.error)
                .setTimestamp();
            return ctx.send({ embeds: [embed] });
        }
    },
};

export default command;
