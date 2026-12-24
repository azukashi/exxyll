import { ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'doublestruck',
    aliases: ['ds'],
    description: 'Convert a text to Double Struck',
    category: 'Fun',
    emoji: ':pause_button:',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'text',
            description: 'Text to doublestruck',
            required: true,
        },
    ],
    async execute(ctx) {
        const text = textOption(ctx, 'text');
        if (!text) return ctx.reply('Please specify a text to be converted!');
        const url = new URL('https://api.popcat.xyz/doublestruck');
        url.searchParams.set('text', text);
        const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The conversion request failed. Try again later.');
        const body = (await response.json()) as { text: string };
        return ctx.send({ content: body.text });
    },
};

export default command;
