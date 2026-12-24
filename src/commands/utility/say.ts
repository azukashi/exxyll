import { ApplicationCommandOptionType, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'say',
    description: 'Echo a text',
    category: 'utility',
    aliases: ['echo'],
    emoji: '💬',
    userPermissions: [PermissionFlagsBits.ManageMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [{ type: ApplicationCommandOptionType.String, name: 'text', description: 'Text to say', required: true }],
    async execute(ctx) {
        const text = textOption(ctx, 'text').trim();
        if (!text) return ctx.reply('Please specify a text!');
        return ctx.send({ content: text.slice(0, 2000), allowedMentions: { parse: [] } });
    },
};
export default command;
