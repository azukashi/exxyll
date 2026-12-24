import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits, type User } from 'discord.js';
import type { Command } from '../../types';

const command: Command = {
    name: 'hug',
    description: 'Hug someone!',
    category: 'Fun',
    emoji: '<a:PeepoHug:879937919920508978>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.User,
            name: 'user',
            description: 'User who you want to hug',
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
        if (user.id === ctx.user.id) return ctx.reply(`No, U can't hug yourself.`);
        if (user.id === ctx.client.user?.id) return ctx.reply(`No, U can't hug me.`);
        if (user.bot) return ctx.reply(`No, U can't hug bots.`);
        const response = await fetch('https://api.waifu.pics/sfw/hug', { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The image request failed. Try again later.');
        const body = (await response.json()) as { url: string };
        const embed = new EmbedBuilder()
            .setTitle(`${ctx.user.username} hugged ${user.username}`)
            .setImage(body.url)
            .setColor('#FFC0CB')
            .setFooter({ text: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() })
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
