const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isOwner, hasPermissions, canModerate } = require('../src/Utility/permissions');

const memberWith = permissions => ({
    permissions: {
        has: required =>
            (Array.isArray(required) ? required : [required]).every(permission => permissions.includes(permission)),
    },
});

test('isOwner only accepts the configured owner', () => {
    assert.equal(isOwner('123', '123'), true);
    assert.equal(isOwner('456', '123'), false);
    assert.equal(isOwner('123', undefined), false);
});

test('hasPermissions requires every listed permission', () => {
    assert.equal(hasPermissions(memberWith(['SEND_MESSAGES', 'BAN_MEMBERS']), ['BAN_MEMBERS', 'SEND_MESSAGES']), true);
    assert.equal(hasPermissions(memberWith(['SEND_MESSAGES']), ['BAN_MEMBERS', 'SEND_MESSAGES']), false);
    assert.equal(hasPermissions(memberWith(['SEND_MESSAGES'])), true);
    assert.equal(hasPermissions(null, ['BAN_MEMBERS']), false);
});

test('canModerate requires a higher role and rejects self moderation', () => {
    const actor = { id: '1', guild: { ownerId: '9' }, roles: { highest: { position: 10 } } };
    const lower = { id: '2', roles: { highest: { position: 5 } } };
    const equal = { id: '3', roles: { highest: { position: 10 } } };
    assert.equal(canModerate(actor, lower), true);
    assert.equal(canModerate(actor, equal), false);
    assert.equal(canModerate(actor, actor), false);
    assert.equal(canModerate({ ...actor, id: '9' }, equal), true);
});
