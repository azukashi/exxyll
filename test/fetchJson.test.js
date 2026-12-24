const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildUrl } = require('../src/Utility/fetchJson');

test('buildUrl encodes user input as query parameters', () => {
    assert.equal(
        buildUrl('https://example.com/search', { q: 'a & b #c', limit: 1 }),
        'https://example.com/search?q=a+%26+b+%23c&limit=1',
    );
});
