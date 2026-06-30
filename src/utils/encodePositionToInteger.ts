import * as Phaser from 'phaser';

export const encodePositionToInteger = (position: Phaser.Types.Math.Vector2Like): number => {
	const x = position.x;
	const y = position.y;

	return (y << 8) | x;
}

