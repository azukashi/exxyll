import { ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const emojify = (text: string) =>
    [...text.toLowerCase()]
        .map(char => {
            if (/[a-z]/.test(char)) return String.fromCodePoint(0x1f1e6 + char.charCodeAt(0) - 97);
            if (/[0-9]/.test(char)) return `${char}\uFE0F\u20E3`;
            return char === ' ' ? '   ' : char;
        })
        .join(' ');

const command: Command = {
    name: 'emojify',
    description: 'Emojify a text',
    category: 'Utility',
    emoji: '🇦',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        { type: ApplicationCommandOptionType.String, name: 'text', description: 'Text to convert', required: true },
    ],
    async execute(ctx) {
        const text = textOption(ctx, 'text').trim();
        if (!text) return ctx.reply('Please specify a text!');
        return ctx.send({ content: emojify(text).slice(0, 2000), allowedMentions: { parse: [] } });
    },
};
export default command;
