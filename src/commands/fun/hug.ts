import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { resolveUser } from '../../libs/context';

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
        const user = await resolveUser(ctx);
        if (!user) return ctx.reply('Please mention a user!');
        if (user.id === ctx.user.id) return ctx.reply(`No, U can't hug yourself.`);
        if (user.id === ctx.client.user?.id) return ctx.reply(`No, U can't hug me.`);
        if (user.bot) return ctx.reply(`No, U can't hug bots.`);
        const response = await fetch('https://nekos.best/api/v2/hug', { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The image request failed. Try again later.');
        const body = (await response.json()) as { results?: { url: string }[] };
        const image = body.results?.[0]?.url;
        if (!image) return ctx.reply('The image request failed. Try again later.');
        const embed = new EmbedBuilder()
            .setTitle(`${ctx.user.username} hugged ${user.username}`)
            .setImage(image)
            .setColor('#FFC0CB')
            .setFooter({ text: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() })
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
