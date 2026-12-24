const isOwner = (userId, ownerId) => Boolean(ownerId) && userId === ownerId;

const hasPermissions = (member, required = 'SEND_MESSAGES') => Boolean(member?.permissions?.has(required));

const canModerate = (actor, target) =>
    Boolean(
        actor &&
        target &&
        actor.id !== target.id &&
        (actor.id === actor.guild?.ownerId || actor.roles.highest.position > target.roles.highest.position),
    );

module.exports = { isOwner, hasPermissions, canModerate };
