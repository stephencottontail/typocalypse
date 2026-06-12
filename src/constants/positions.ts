import * as Phaser from 'phaser';

export const towers: Record<string, Phaser.Types.Math.Vector2Like> = {
	q: { x: 8, y: 4 },
	w: { x: 10, y: 4 },
	e: { x: 12, y: 4 },
	r: { x: 14, y: 4 },
	a: { x: 8, y: 6 },
	s: { x: 10, y: 6 },
	d: { x: 12, y: 6 },
	f: { x: 14, y: 6 },
	z: { x: 8, y: 8 },
	x: { x: 10, y: 8 },
	c: { x: 12, y: 8 },
	v: { x: 14, y: 8 }
}

export const endpoints: Record<string, Phaser.Types.Math.Vector2Like> = {
	'begin': { x: 3, y: 7 },
	'end': { x: 19, y: 7 }
}

export const prompt: Phaser.Types.Math.Vector2Like = { x: 1, y: 20 };

export const primary: Phaser.Types.Math.Vector2Like = { x: 26, y: 2 };

