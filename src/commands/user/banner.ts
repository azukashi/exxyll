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
    name: 'banner',
    description: 'Get and see a user banner',
    category: 'user',
    emoji: '🖼️',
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
        const { user: target } = await resolveTarget(ctx);
        const user = await target.fetch(true);
        const banner = user.bannerURL({ size: 1024 });
        if (banner) {
            const embed = new EmbedBuilder()
                .setTitle(`${user.username}'s banner`)
                .setImage(banner)
                .setColor(Colors.Blue);
            return ctx.send({ embeds: [embed] });
        }
        if (user.accentColor != null) {
            const embed = new EmbedBuilder()
                .setDescription(`${user.username} doesn't have a banner, but they do have an accent color!`)
                .setColor(user.accentColor);
            return ctx.send({ embeds: [embed] });
        }
        return ctx.reply(`${user.username} has no banner and no accent color.`);
    },
};
export default command;
