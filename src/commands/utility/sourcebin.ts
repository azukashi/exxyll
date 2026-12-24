import { ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import { create } from 'sourcebin';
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
        const bin = await create([{ name: 'code.js', content, language: 'javascript' }], {
            title: 'Result Code',
            description: 'Code uploaded by Exxyll Discord Bot',
        });
        return ctx.send({ content: `Your code has been posted!\n${bin.url}`, allowedMentions: { parse: [] } });
    },
};
export default command;
