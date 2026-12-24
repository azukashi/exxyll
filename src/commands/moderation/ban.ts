import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { canModerate } from '../../libs/permissions';
import { embedColors } from '../../libs/embed';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'ban',
    description: 'Ban a member from the server',
    category: 'Moderation',
    aliases: ['bonk'],
    emoji: '🔨',
    userPermissions: [PermissionFlagsBits.BanMembers, PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.BanMembers, PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.User,
            name: 'member',
            description: 'Member to ban',
            required: true,
        },
        {
            type: ApplicationCommandOptionType.String,
            name: 'reason',
            description: 'Reason for the ban',
        },
    ],
    async execute(ctx) {
        const targetId = ctx.options.get('member');
        const member =
            ctx.message?.mentions.members?.first() ??
            (await ctx.guild.members
                .fetch(typeof targetId === 'string' ? targetId : (ctx.args[0] ?? '').replace(/[<@!>]/g, ''))
                .catch(() => null));
        if (!member) return ctx.reply('Please mention a member to ban.');
        if (!canModerate(ctx.member, member)) {
            return ctx.reply('You cannot ban a member with an equal or higher role.');
        }
        if (!member.bannable) {
            return ctx.reply('I cannot ban that member. Check my role position and permissions.');
        }
        const reason = textOption(ctx, 'reason', 1) || 'No reason provided';
        try {
            await member.ban({ reason });
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not ban that member. Check my role position and permissions.');
        }
        const embed = new EmbedBuilder()
            .setTitle(`Successfully banned ${member.user.username} from this server.`)
            .setThumbnail(member.user.displayAvatarURL({ extension: 'png', size: 512 }))
            .addFields(
                { name: 'Banned user', value: `<@${member.id}>` },
                { name: 'Moderator', value: `<@${ctx.user.id}>` },
                { name: 'Reason', value: reason },
            )
            .setColor(embedColors.danger)
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
