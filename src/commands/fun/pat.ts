import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { resolveUser } from '../../libs/context';

const command: Command = {
    name: 'pat',
    description: 'Pat someone!',
    category: 'Fun',
    emoji: '<a:Peepo_Pat:880270920126709830>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.User,
            name: 'user',
            description: 'User who you want to pat',
            required: true,
        },
    ],
    async execute(ctx) {
        const user = await resolveUser(ctx);
        if (!user) return ctx.reply('Please mention a user!');
        const response = await fetch('https://nekos.best/api/v2/pat', { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The image request failed. Try again later.');
        const body = (await response.json()) as { results?: { url: string }[] };
        const image = body.results?.[0]?.url;
        if (!image) return ctx.reply('The image request failed. Try again later.');
        const embed = new EmbedBuilder()
            .setTitle(`${ctx.user.username} patting ${user.username}`)
            .setImage(image)
            .setColor('#FFC0CB')
            .setFooter({ text: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() })
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
