import { ApplicationCommandOptionType, AttachmentBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'pika',
    aliases: ['pikachu'],
    description: 'Generate Pikachu Pog Memes',
    category: 'Fun',
    emoji: '🤯',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'text',
            description: 'First argument',
            required: true,
        },
    ],
    async execute(ctx) {
        const text = textOption(ctx, 'text');
        if (!text) return ctx.reply('Please specify a text!');
        const image = `https://api.popcat.xyz/pikachu?text=${encodeURIComponent(text)}`;
        return ctx.send({ files: [new AttachmentBuilder(image, { name: 'poggg pika.png' })] });
    },
};

export default command;
