import * as Phaser from 'phaser';
import { encodePositionToInteger } from '../utils';

export const encodeRangeToIntegers = (range: number[][], startingPosition: Phaser.Types.Math.Vector2Like): Set<number> => {
	const affectedTiles = range.map((tile) => {
		const x = startingPosition.x + tile[0];
		const y = startingPosition.y + tile[1];

		return encodePositionToInteger({ x: x, y: y });
	});

	return new Set(affectedTiles);
}

