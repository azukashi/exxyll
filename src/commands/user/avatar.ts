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
    name: 'avatar',
    description: "Show a user's avatar",
    category: 'user',
    aliases: ['pfp'],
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
        const { user } = await resolveTarget(ctx);
        const embed = new EmbedBuilder()
            .setTitle(`${user.username}'s avatar`)
            .setDescription(
                `[PNG](${user.displayAvatarURL({ extension: 'png' })}) | [JPG](${user.displayAvatarURL({ extension: 'jpg' })}) | [WEBP](${user.displayAvatarURL({ extension: 'webp' })})`,
            )
            .setImage(user.displayAvatarURL({ size: 512 }))
            .setColor(Colors.Blue);
        return ctx.send({ embeds: [embed] });
    },
};
export default command;
