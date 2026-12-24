import { ApplicationCommandOptionType, AttachmentBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'drake',
    description: 'Generate Drake Memes',
    category: 'Fun',
    emoji: '<:drakeYea:880266535908819025>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'text_1',
            description: 'First Argument',
            required: true,
        },
        {
            type: ApplicationCommandOptionType.String,
            name: 'text_2',
            description: 'Second Argument',
            required: true,
        },
    ],
    async execute(ctx) {
        const split = ctx.args.join(' ').split(',');
        const text1 = (ctx.options.get('text_1') as string | undefined) ?? split[0];
        const text2 = (ctx.options.get('text_2') as string | undefined) ?? split[1];
        if (!text1 || !text2) return ctx.reply('You need to specify two sentences separated with comma `,`');
        const url = new URL('https://api.popcat.xyz/drake');
        url.searchParams.set('text1', text1);
        url.searchParams.set('text2', text2);
        const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The meme request failed. Try again later.');
        const image = Buffer.from(await response.arrayBuffer());
        return ctx.send({ files: [new AttachmentBuilder(image, { name: 'drake.png' })] });
    },
};

export default command;
