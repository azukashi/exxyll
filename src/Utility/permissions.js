const isOwner = (userId, ownerId) => Boolean(ownerId) && userId === ownerId;

const hasPermissions = (member, required = 'SEND_MESSAGES') => Boolean(member?.permissions?.has(required));

module.exports = { isOwner, hasPermissions };
