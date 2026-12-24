import { expect, test } from 'bun:test';
import { PermissionFlagsBits, PermissionsBitField } from 'discord.js';
import { canModerate, hasPermissions, isOwner } from '../src/libs/permissions';
import { buildUrl } from '../src/libs/http';

test('isOwner only accepts the configured owner', () => {
    expect(isOwner('123', '123')).toBe(true);
    expect(isOwner('456', '123')).toBe(false);
    expect(isOwner('123', undefined)).toBe(false);
});

test('hasPermissions requires every listed permission', () => {
    const member = { permissions: new PermissionsBitField([PermissionFlagsBits.SendMessages]) } as never;
    expect(hasPermissions(member, [PermissionFlagsBits.SendMessages])).toBe(true);
    expect(hasPermissions(member, [PermissionFlagsBits.BanMembers])).toBe(false);
    expect(hasPermissions(null, [PermissionFlagsBits.BanMembers])).toBe(false);
});

test('canModerate requires a higher role and rejects self moderation', () => {
    const actor = { id: '1', guild: { ownerId: '9' }, roles: { highest: { position: 10 } } } as never;
    const lower = { id: '2', roles: { highest: { position: 5 } } } as never;
    const equal = { id: '3', roles: { highest: { position: 10 } } } as never;
    expect(canModerate(actor, lower)).toBe(true);
    expect(canModerate(actor, equal)).toBe(false);
    expect(canModerate(actor, actor)).toBe(false);
});

test('buildUrl encodes user input as query parameters', () => {
    expect(buildUrl('https://example.com/search', { q: 'a & b #c', limit: 1 })).toBe(
        'https://example.com/search?q=a+%26+b+%23c&limit=1',
    );
});
