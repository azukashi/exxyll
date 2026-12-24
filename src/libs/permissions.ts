import { PermissionFlagsBits, type GuildMember, type PermissionResolvable } from 'discord.js';

export const isOwner = (userId: string, ownerId: string | undefined): boolean => Boolean(ownerId) && userId === ownerId;

export const hasPermissions = (
    member: GuildMember | null | undefined,
    required: PermissionResolvable | PermissionResolvable[] = PermissionFlagsBits.SendMessages,
): boolean => Boolean(member?.permissions.has(required));

export const canModerate = (actor: GuildMember | null | undefined, target: GuildMember | null | undefined): boolean =>
    Boolean(
        actor &&
        target &&
        actor.id !== target.id &&
        (actor.id === actor.guild.ownerId || actor.roles.highest.position > target.roles.highest.position),
    );
