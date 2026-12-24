import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits, type User } from 'discord.js';
import type { Command } from '../../types';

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
        const option = ctx.options.get('user');
        const user =
            ctx.message?.mentions.users.first() ??
            (typeof option === 'string'
                ? await ctx.client.users.fetch(option).catch(() => undefined)
                : (option as User | undefined));
        if (!user) return ctx.reply('Please mention a user!');
        const response = await fetch('https://api.waifu.pics/sfw/pat', { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The image request failed. Try again later.');
        const body = (await response.json()) as { url: string };
        const embed = new EmbedBuilder()
            .setTitle(`${ctx.user.username} patting ${user.username}`)
            .setImage(body.url)
            .setColor('#FFC0CB')
            .setFooter({ text: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() })
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
