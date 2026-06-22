import { expect, describe, it } from 'vitest';
import { formatLogDisplay } from '../utils';

const cases = [
	{ timestamp: 0, content: 'foo', expected: '[00000] foo' },
	{ timestamp: 2133, content: 'foo', expected: '[002.1] foo' },
	{ timestamp: 1000000, content: 'foo', expected: '[16m40] foo' }
];

describe('verify timestamp formatting', () => {
	it.each(cases)('$timestamp, $content should be $expected', ({ timestamp, content, expected }: { timestamp: number, content: string, expected: string }) => {
		expect(formatLogDisplay(timestamp, content)).toBe(expected);
	});
});

