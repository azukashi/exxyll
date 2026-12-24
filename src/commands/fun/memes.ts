import { EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { embedColors } from '../../libs/embed';

interface Meme {
    title: string;
    link: string;
    subreddit: string;
    content: { image: string };
}

const command: Command = {
    name: 'memes',
    aliases: ['meme'],
    description: 'Generate Random Memes',
    category: 'Fun',
    emoji: '🤣',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    async execute(ctx) {
        const response = await fetch('https://api.popcat.xyz/meme', { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The meme request failed. Try again later.');
        const meme = (await response.json()) as Meme;
        const embed = new EmbedBuilder()
            .setTitle(meme.title)
            .setURL(meme.link)
            .setColor(embedColors.accent)
            .setImage(meme.content.image)
            .setFooter({ text: `r/${meme.subreddit}` });
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
