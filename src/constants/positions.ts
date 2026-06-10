import * as Phaser from 'phaser';

export const towers: Record<string, Phaser.Types.Math.Vector2Like> = {
	A: { x: 8, y: 4 },
	B: { x: 10, y: 4 },
	C: { x: 12, y: 4 },
	D: { x: 14, y: 4 },
	E: { x: 8, y: 6 },
	F: { x: 10, y: 6 },
	G: { x: 12, y: 6 },
	H: { x: 14, y: 6 },
	I: { x: 8, y: 8 },
	J: { x: 10, y: 8 },
	K: { x: 12, y: 8 },
	L: { x: 14, y: 8 }
}

export const endpoints: Record<string, Phaser.Types.Math.Vector2Like> = {
	'begin': { x: 3, y: 7 },
	'end': { x: 19, y: 7 }
}

export const prompt: Phaser.Types.Math.Vector2Like = { x: 1, y: 20 };

