import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PermissionFlagsBits, PermissionsBitField } from 'discord.js';
import { canModerate, hasPermissions, isOwner } from '../src/utils/permissions';
import { buildUrl } from '../src/utils/fetchJson';

test('isOwner only accepts the configured owner', () => {
    assert.equal(isOwner('123', '123'), true);
    assert.equal(isOwner('456', '123'), false);
    assert.equal(isOwner('123', undefined), false);
});

test('hasPermissions requires every listed permission', () => {
    const member = { permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]) } as never;
    assert.equal(hasPermissions(member, [PermissionFlagsBits.SendMessages]), true);
    assert.equal(hasPermissions(member, [PermissionFlagsBits.BanMembers]), false);
    assert.equal(hasPermissions(null, [PermissionFlagsBits.BanMembers]), false);
});

test('canModerate requires a higher role and rejects self moderation', () => {
    const actor = { id: '1', guild: { ownerId: '9' }, roles: { highest: { position: 10 } } } as never;
    const lower = { id: '2', roles: { highest: { position: 5 } } } as never;
    const equal = { id: '3', roles: { highest: { position: 10 } } } as never;
    assert.equal(canModerate(actor, lower), true);
    assert.equal(canModerate(actor, equal), false);
    assert.equal(canModerate(actor, actor), false);
});

test('buildUrl encodes user input as query parameters', () => {
    assert.equal(
        buildUrl('https://example.com/search', { q: 'a & b #c', limit: 1 }),
        'https://example.com/search?q=a+%26+b+%23c&limit=1',
    );
});
