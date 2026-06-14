import * as Phaser from 'phaser';
import { TILE_W, TILE_H } from '../constants/measurements';
import { type Coordinates } from '../types/Coordinates';

const tileToWorldXY = (tile: Phaser.Types.Math.Vector2Like): Record<Coordinates, number> => {
	const { x, y } = tile;

	return {
		x: x * TILE_W,
	   	y: y * TILE_H
   	}
}

export default tileToWorldXY;

