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
    name: 'checkperms',
    description: 'Check user permissions in this guild and channel',
    category: 'user',
    aliases: ['userperms'],
    emoji: '✅',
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
        const { member } = await resolveTarget(ctx);
        if (!member) return ctx.reply('❌ User not found in this server.');
        const server = member.permissions.serialize();
        const channel = ctx.channel.isDMBased() ? server : (ctx.channel.permissionsFor(member)?.serialize() ?? server);
        const rows = (Object.keys(server) as (keyof typeof server)[]).map(
            perm =>
                `${server[perm] ? '✅' : '❌'} | ${channel[perm] ? '✅' : '❌'} | ${perm.replace(/([A-Z])/g, ' $1').trim()}`,
        );
        const embed = new EmbedBuilder()
            .setColor(member.displayColor || Colors.Grey)
            .setTitle(`${member.displayName}'s Permissions`)
            .setFooter({ text: `Requested by ${ctx.user.tag}`, iconURL: ctx.user.displayAvatarURL() })
            .setDescription(
                [
                    '♨️ - This server',
                    '#️⃣ - Current channel',
                    '```properties',
                    '♨️ | #️⃣ | Permission',
                    ...rows,
                    '```',
                ].join('\n'),
            );
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
