import { ApplicationCommandOptionType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { canModerate } from '../../libs/permissions';
import { embedColors } from '../../libs/embed';
import { textOption } from '../../libs/context';

const command: Command = {
    name: 'kick',
    description: 'Kick a member from the server',
    category: 'Moderation',
    emoji: '⛏️',
    userPermissions: [PermissionFlagsBits.KickMembers, PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.KickMembers, PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.User,
            name: 'member',
            description: 'Member to kick',
            required: true,
        },
        {
            type: ApplicationCommandOptionType.String,
            name: 'reason',
            description: 'Reason for the kick',
        },
    ],
    async execute(ctx) {
        const targetId = ctx.options.get('member');
        const member =
            ctx.message?.mentions.members?.first() ??
            (await ctx.guild.members
                .fetch(typeof targetId === 'string' ? targetId : (ctx.args[0] ?? '').replace(/[<@!>]/g, ''))
                .catch(() => null));
        if (!member) return ctx.reply('Please mention a member to kick.');
        if (!canModerate(ctx.member, member)) {
            return ctx.reply('You cannot kick a member with an equal or higher role.');
        }
        if (!member.kickable) {
            return ctx.reply('I cannot kick that member. Check my role position and permissions.');
        }
        const reason = textOption(ctx, 'reason', 1) || 'No reason provided';
        try {
            await member.kick(reason);
        } catch (err) {
            console.log(err);
            return ctx.reply('I could not kick that member. Check my role position and permissions.');
        }
        const embed = new EmbedBuilder()
            .setTitle(`Successfully kicked ${member.user.username} from this server.`)
            .setThumbnail(member.user.displayAvatarURL({ extension: 'png', size: 512 }))
            .addFields(
                { name: 'Kicked user', value: `<@${member.id}>` },
                { name: 'Moderator', value: `<@${ctx.user.id}>` },
                { name: 'Reason', value: reason },
            )
            .setColor(embedColors.danger)
            .setTimestamp();
        return ctx.send({ embeds: [embed] });
    },
};

export default command;
