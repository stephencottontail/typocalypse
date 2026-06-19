import * as Phaser from 'phaser';

export const towers: Record<string, Phaser.Types.Math.Vector2Like> = {
	q: { x: 24, y: 11 },
	w: { x: 26, y: 11 },
	e: { x: 28, y: 11 },
	r: { x: 30, y: 11 },
	a: { x: 24, y: 13 },
	s: { x: 26, y: 13 },
	d: { x: 28, y: 13 },
	f: { x: 30, y: 13 },
	z: { x: 24, y: 15 },
	x: { x: 26, y: 15 },
	c: { x: 28, y: 15 },
	v: { x: 30, y: 15 }
}

export const endpoints: Record<string, Phaser.Types.Math.Vector2Like> = {
	'begin': { x: 19, y: 13 },
	'end': { x: 35, y: 13 }
}

export const prompt: Phaser.Types.Math.Vector2Like = { x: 1, y: 20 };

export const primary: Phaser.Types.Math.Vector2Like = { x: 26, y: 2 };

