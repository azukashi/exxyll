import type { GuildMember, User } from 'discord.js';
import type { CommandContext } from '../types';

export const textOption = (ctx: CommandContext, name: string, argsFrom = 0): string =>
    String(ctx.options.get(name) ?? ctx.args.slice(argsFrom).join(' '));

export const resolveUser = async (ctx: CommandContext, optionName = 'user'): Promise<User | undefined> => {
    const option = ctx.options.get(optionName);
    return (
        ctx.message?.mentions.users.first() ??
        (typeof option === 'string'
            ? await ctx.client.users.fetch(option).catch(() => undefined)
            : (option as User | undefined))
    );
};

export const resolveTarget = async (ctx: CommandContext): Promise<{ user: User; member: GuildMember | null }> => {
    const option = ctx.options.get('user');
    const optionId = typeof option === 'string' ? option : (option as { id?: string } | undefined)?.id;
    const mentioned = ctx.message?.mentions.users.first();
    const id = optionId ?? mentioned?.id ?? ctx.args[0]?.match(/\d{17,20}/)?.[0] ?? ctx.user.id;
    const member = await ctx.guild.members.fetch(id).catch(() => null);
    const user = member?.user ?? (await ctx.client.users.fetch(id).catch(() => ctx.user));
    return { user, member };
};
