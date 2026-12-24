import { ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'sourcebin',
    description: 'Upload code to Sourcebin',
    category: 'utility',
    aliases: ['srcbin'],
    emoji: '📃',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        { type: ApplicationCommandOptionType.String, name: 'code', description: 'Code to upload', required: true },
    ],
    async execute(ctx) {
        const content = textOption(ctx, 'code').trim();
        if (!content) return ctx.reply('Please give code to upload!');
        const response = await fetch('https://sourceb.in/api/bins', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: 'Result Code',
                description: 'Code uploaded by Exxyll Discord Bot',
                files: [{ name: 'code.js', content }],
            }),
            signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) return ctx.reply('Sourcebin rejected the upload. Try again later.');
        const bin = (await response.json()) as { key: string };
        return ctx.send({
            content: `Your code has been posted!\nhttps://sourceb.in/${bin.key}`,
            allowedMentions: { parse: [] },
        });
    },
};

export default command;
