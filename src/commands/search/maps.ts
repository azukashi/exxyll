import { ApplicationCommandOptionType, AttachmentBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'maps',
    aliases: ['gmaps'],
    description: 'Returns information about a location',
    category: 'Search',
    emoji: '🗺️',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles],
    options: [
        {
            type: ApplicationCommandOptionType.String,
            name: 'location',
            description: 'Location to search',
            required: true,
        },
    ],
    async execute(ctx) {
        const location = textOption(ctx, 'location');
        if (!location) return ctx.reply('Provide a valid location');
        const site = `https://maps.google.com/?q=${encodeURIComponent(location)}`;
        try {
            const waiting = (await ctx.send({
                content: '**Please wait...** This may take up to 10 seconds.',
            })) as { delete?: () => Promise<unknown> } | undefined;
            const response = await fetch(
                `https://image.thum.io/get/width/1920/crop/675/noanimate/${encodeURIComponent(site)}`,
                { signal: AbortSignal.timeout(15000) },
            );
            if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
            const image = Buffer.from(await response.arrayBuffer());
            await waiting?.delete?.().catch(() => undefined);
            return ctx.send({ files: [new AttachmentBuilder(image, { name: `${location}.png` })] });
        } catch (err) {
            return ctx.reply(`An error occurred: \`${err instanceof Error ? err.message : err}\`. Try again later!`);
        }
    },
};

export default command;
