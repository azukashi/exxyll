import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

interface YouTubeVideo {
    type: string;
    title: string;
    url: string;
    bestThumbnail: { url: string | null };
    author: {
        name: string;
        url: string;
        verified: boolean;
        bestAvatar: { url: string | null };
    } | null;
    description: string | null;
    duration: string | null;
    uploadedAt: string | null;
    views: number | null;
}

const ytsr = require('ytsr') as (query: string) => Promise<{ items: YouTubeVideo[] }>;

const command: Command = {
    name: 'youtube-search',
    aliases: ['yts', 'ytsrc'],
    description: 'Search a video from YouTube',
    category: 'Search',
    emoji: '🔍',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    slash: false,
    async execute(ctx) {
        const query = ctx.args.join(' ');
        if (!query) return ctx.reply('Provide a search query to search!');
        const result = await ytsr(query).catch(() => undefined);
        const video = result?.items.find(item => item.type === 'video');
        if (!video) return ctx.send({ content: `No results found for ${query}` });
        const embed = new EmbedBuilder()
            .setTitle(video.title)
            .setURL(video.url)
            .setDescription(video.description || 'No description provided.')
            .addFields({
                name: 'Song information',
                value: `**Creator**: ${video.author ? `[${video.author.name}](${video.author.url})` : 'Unknown'} ${
                    video.author?.verified ? ':white_check_mark: (Verified)' : '​'
                }\n**Length**: ${video.duration ?? 'Unknown'} minute(s)\n**Uploaded**: ${
                    video.uploadedAt ?? 'Unknown'
                }\n**Views**: ${video.views?.toLocaleString() ?? 'Unknown'}`,
            });
        if (video.bestThumbnail.url) embed.setImage(video.bestThumbnail.url);
        if (video.author?.bestAvatar.url) embed.setThumbnail(video.author.bestAvatar.url);
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
