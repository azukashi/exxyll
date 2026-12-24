import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

interface VideoRenderer {
    videoId: string;
    title?: { runs?: { text: string }[] };
    ownerText?: { runs?: { text: string; navigationEndpoint?: { browseEndpoint?: { canonicalBaseUrl?: string } } }[] };
    lengthText?: { simpleText?: string };
    viewCountText?: { simpleText?: string };
    publishedTimeText?: { simpleText?: string };
    thumbnail?: { thumbnails?: { url: string }[] };
    detailedMetadataSnippets?: { snippetText?: { runs?: { text: string }[] } }[];
    ownerBadges?: { metadataBadgeRenderer?: { style?: string } }[];
}

function findVideoRenderer(value: unknown): VideoRenderer | undefined {
    if (!value || typeof value !== 'object') return undefined;
    const record = value as Record<string, unknown>;
    if (record.videoRenderer && typeof record.videoRenderer === 'object') {
        return record.videoRenderer as VideoRenderer;
    }
    for (const child of Object.values(record)) {
        const found = findVideoRenderer(child);
        if (found) return found;
    }
    return undefined;
}

async function searchYouTube(query: string): Promise<VideoRenderer | undefined> {
    const response = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, {
        headers: {
            'User-Agent':
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
            'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`YouTube search failed with ${response.status}`);
    const html = await response.text();
    const match = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
    if (!match?.[1]) return undefined;
    return findVideoRenderer(JSON.parse(match[1]));
}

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
        const video = await searchYouTube(query).catch(() => undefined);
        if (!video) return ctx.send({ content: `No results found for ${query}` });
        const title = video.title?.runs?.map(run => run.text).join('') || 'Untitled video';
        const owner = video.ownerText?.runs?.[0];
        const description =
            video.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map(run => run.text).join('') ||
            'No description provided.';
        const verified = video.ownerBadges?.some(badge => badge.metadataBadgeRenderer?.style?.includes('VERIFIED'));
        const embed = new EmbedBuilder()
            .setTitle(title.slice(0, 256))
            .setURL(`https://www.youtube.com/watch?v=${video.videoId}`)
            .setDescription(description.slice(0, 4096))
            .addFields({
                name: 'Song information',
                value: `**Creator**: ${owner ? `[${owner.text}](https://www.youtube.com${owner.navigationEndpoint?.browseEndpoint?.canonicalBaseUrl ?? ''})` : 'Unknown'} ${verified ? ':white_check_mark: (Verified)' : ''}\n**Length**: ${video.lengthText?.simpleText ?? 'Unknown'}\n**Uploaded**: ${video.publishedTimeText?.simpleText ?? 'Unknown'}\n**Views**: ${video.viewCountText?.simpleText ?? 'Unknown'}`,
            });
        const thumbnail = video.thumbnail?.thumbnails?.at(-1)?.url;
        if (thumbnail) embed.setImage(thumbnail);
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
