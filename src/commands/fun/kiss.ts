import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { resolveUser } from '../../libs/context';

const command: Command = {
    name: 'kiss',
    description: 'Kiss someone!',
    category: 'Fun',
    emoji: '<:KizunaKiss2:880267449138831441>',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.User,
            name: 'user',
            description: 'User who you want to kiss',
            required: true,
        },
    ],
    async execute(ctx) {
        const user = await resolveUser(ctx);
        if (!user) return ctx.reply('Please mention a user!');
        if (user.id === ctx.user.id) return ctx.reply(`No, U can't kiss yourself.`);
        if (user.id === ctx.client.user?.id) return ctx.reply(`No, U can't kiss me.`);
        if (user.bot) return ctx.reply(`No, U can't kiss bots.`);
        const response = await fetch('https://nekos.best/api/v2/kiss', { signal: AbortSignal.timeout(8000) });
        if (!response.ok) return ctx.reply('The image request failed. Try again later.');
        const body = (await response.json()) as { results?: { url: string }[] };
        const image = body.results?.[0]?.url;
        if (!image) return ctx.reply('The image request failed. Try again later.');
        const embed = new EmbedBuilder()
            .setTitle(`${ctx.user.username} Kissed ${user.username}`)
            .setImage(image)
            .setColor('#FFC0CB')
            .setFooter({ text: ctx.user.tag, iconURL: ctx.user.displayAvatarURL() })
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
