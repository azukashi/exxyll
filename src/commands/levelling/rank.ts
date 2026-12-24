import { ApplicationCommandOptionType, AttachmentBuilder, PermissionFlagsBits } from 'discord.js';
import { Font, RankCardBuilder } from 'canvacord';
import type { Command } from '../../types';
import { fetchLevel, xpFor } from '../../libs/levelling';

Font.loadDefault();

const command: Command = {
    name: 'rank',
    description: 'See your current level',
    category: 'Levelling',
    emoji: '📈',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.User,
            name: 'user',
            description: 'User to show the rank of',
        },
    ],
    async execute(ctx) {
        const targetId = ctx.options.get('user');
        const user =
            ctx.message?.mentions.users.first() ??
            (typeof targetId === 'string' || ctx.args[0]
                ? await ctx.client.users
                      .fetch(typeof targetId === 'string' ? targetId : (ctx.args[0] ?? '').replace(/[<@!>]/g, ''))
                      .catch(() => null)
                : ctx.user);
        if (!user) return ctx.reply('I could not find that user.');

        const target = await fetchLevel(user.id, ctx.guild.id);
        if (!target) return ctx.reply(`${user.tag} has no XP yet. Start chatting to gain XP.`);

        try {
            const card = await new RankCardBuilder()
                .setAvatar(user.displayAvatarURL({ extension: 'png' }))
                .setCurrentXP(target.xp)
                .setRequiredXP(xpFor(target.level + 1))
                .setLevel(target.level)
                .setRank(1)
                .setBackground('https://images-na.ssl-images-amazon.com/images/I/61qBaKk%2B88L._SL1000_.jpg')
                .setUsername(user.username)
                .setDisplayName(user.username)
                .build({ format: 'png' });
            return ctx.reply({ files: [new AttachmentBuilder(card, { name: 'rank.png' })] });
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not build that rank card. Try again later.');
        }
    },
};

export default command;
