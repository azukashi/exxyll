import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'tweet',
    aliases: ['twitter'],
    description: 'Tweet something!',
    category: 'Fun',
    emoji: '🐦',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'text',
            description: 'Text to tweet',
            required: true,
        },
    ],
    async execute(ctx) {
        const text = textOption(ctx, 'text');
        if (!text) return ctx.reply('Please specify a text!');
        const url = new URL('https://nekobot.xyz/api/imagegen');
        url.searchParams.set('type', 'tweet');
        url.searchParams.set('username', ctx.user.username);
        url.searchParams.set('text', text);
        const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The tweet request failed. Try again later.');
        const data = (await response.json()) as { message: string };
        const embed = new EmbedBuilder().setTitle('Tweet!').setImage(data.message).setColor('Blue').setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
