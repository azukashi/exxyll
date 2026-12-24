import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

interface AniListAnime {
    title: { romaji: string };
    episodes: number | null;
    format: string | null;
    status: string | null;
    coverImage: { large: string };
}

const AniList = require('anilist-node') as new () => {
    media: { anime(id: number): Promise<AniListAnime> };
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
            const response = await fetch(`https://api.trace.moe/search?cutBorders&url=${encodeURIComponent(image)}`, {
                signal: AbortSignal.timeout(15000),
            });
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
            const body = (await response.json()) as TraceMoeResult;
            const match = body.result?.[0];
            if (!match) throw new Error('No results found');
            const data = await new AniList().media.anime(match.anilist);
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
                .setColor('#FF0000')
                .setTimestamp();
            return ctx.send({ embeds: [embed] });
        }
    },
};

export default command;
