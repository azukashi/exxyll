import {
    ApplicationCommandOptionType,
    Colors,
    EmbedBuilder,
    PermissionFlagsBits,
    type GuildMember,
    type User,
} from 'discord.js';
import type { Command, CommandContext } from '../../types';

async function resolveTarget(ctx: CommandContext): Promise<{ user: User; member: GuildMember | null }> {
    const option = ctx.options.get('user');
    const optionId = typeof option === 'string' ? option : (option as { id?: string } | undefined)?.id;
    const mentioned = ctx.message?.mentions.users.first();
    const id = optionId ?? mentioned?.id ?? ctx.args[0]?.match(/\d{17,20}/)?.[0] ?? ctx.user.id;
    const member = await ctx.guild.members.fetch(id).catch(() => null);
    const user = member?.user ?? (await ctx.client.users.fetch(id).catch(() => ctx.user));
    return { user, member };
}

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
