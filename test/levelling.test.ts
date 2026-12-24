import { describe, expect, test } from 'bun:test';
import { levelFor, xpFor } from '../src/libs/levelling';

describe('xpFor', () => {
    test('follows 100 * level^2', () => {
        expect(xpFor(0)).toBe(0);
        expect(xpFor(1)).toBe(100);
        expect(xpFor(2)).toBe(400);
        expect(xpFor(5)).toBe(2500);
        expect(xpFor(10)).toBe(10000);
        expect(xpFor(50)).toBe(250000);
    });

    test('is strictly increasing for positive levels', () => {
        for (let level = 1; level < 100; level++) {
            expect(xpFor(level)).toBeGreaterThan(xpFor(level - 1));
        }
    });
});

describe('levelFor', () => {
    test('maps xp boundaries to levels', () => {
        expect(levelFor(0)).toBe(0);
        expect(levelFor(99)).toBe(0);
        expect(levelFor(100)).toBe(1);
        expect(levelFor(399)).toBe(1);
        expect(levelFor(400)).toBe(2);
        expect(levelFor(899)).toBe(2);
        expect(levelFor(900)).toBe(3);
        expect(levelFor(10000)).toBe(10);
    });

    test('is the inverse of xpFor at exact thresholds', () => {
        for (let level = 0; level <= 100; level++) {
            expect(levelFor(xpFor(level))).toBe(level);
            if (level > 0) expect(levelFor(xpFor(level) - 1)).toBe(level - 1);
        }
    });

    test('never returns a negative level', () => {
        expect(levelFor(-1)).toBe(0);
        expect(levelFor(-100000)).toBe(0);
    });

    test('is monotonic in xp', () => {
        let previous = 0;
        for (let xp = 0; xp <= 50000; xp += 137) {
            const level = levelFor(xp);
            expect(level).toBeGreaterThanOrEqual(previous);
            previous = level;
        }
    });
});
