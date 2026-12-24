import { ApplicationCommandOptionType, Colors, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import type { Command } from '../../types';
import { resolveTarget } from '../../libs/context';

const command: Command = {
    name: 'userinfo',
    description: 'Returns user information',
    category: 'user',
    aliases: ['user-info', 'userinf', 'profile'],
    emoji: '👤',
    userPermissions: [PermissionFlagsBits.SendMessages],
    botPermissions: [PermissionFlagsBits.SendMessages],
    options: [
        {
            type: ApplicationCommandOptionType.User,
            name: 'user',
            description: 'Target user (optional)',
            required: false,
        },
    ],
    async execute(ctx) {
        const { user: target, member } = await resolveTarget(ctx);
        const user = await target.fetch(true);
        const daysAgo = (date: Date) => `${Math.floor((Date.now() - date.getTime()) / 86400000)} days ago`;
        const embed = new EmbedBuilder()
            .setTitle(`${user.username}'s User Information`)
            .setThumbnail(user.displayAvatarURL({ size: 512 }))
            .setColor(user.accentColor ?? Colors.Blue)
            .addFields(
                { name: 'User tag', value: user.tag },
                { name: 'User ID', value: user.id },
                { name: 'Creation date', value: `${user.createdAt.toUTCString()} (${daysAgo(user.createdAt)})` },
                ...(member?.joinedAt
                    ? [{ name: 'Date joined', value: `${member.joinedAt.toUTCString()} (${daysAgo(member.joinedAt)})` }]
                    : []),
                ...(member
                    ? [
                          { name: 'Highest role', value: `<@&${member.roles.highest.id}>` },
                          {
                              name: 'Roles',
                              value:
                                  member.roles.cache
                                      .map(r => `${r}`)
                                      .join(' | ')
                                      .slice(0, 1024) || 'None',
                          },
                      ]
                    : []),
            )
            .setFooter({ text: ctx.user.tag })
            .setTimestamp();
        const banner = user.bannerURL({ size: 1024 });
        if (banner) embed.setImage(banner);
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
