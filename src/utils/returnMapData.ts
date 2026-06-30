import * as Phaser from 'phaser';
import * as _ from '../constants/boxDrawing';
import { endpoints } from '../constants/positions';
import { spacer, topBar, dividerTop, dividerMiddle, dividerBottom, middle, bottomBar } from './boxDrawingHelpers';

export const returnPathSequence = (path: number[][]): Array<Phaser.Types.Math.Vector2Like> => {
	const endX: number = endpoints.end.x;
	const endY: number = endpoints.end.y;
	// Note: We need to offset the `y` value because `sequence` assumes
	// the coordinates cover the entire grid, but `path` slots in 10 rows
	// from the top. In other words, the 0th row of `path` is the 10th row
	// of the whole grid.
	const Y_OFFSET: number = 10;
	// Carelessly assume the first step is always to the right
	let delta: Phaser.Types.Math.Vector2Like = { x: 1, y: 0 }; 
	let sequence = [];
	let currentX: number = endpoints.begin.x;
	let currentY: number = endpoints.begin.y;

	while (!(currentX === endX && currentY === endY)) {
		// start from constant beginning
		sequence.push({ x: currentX, y: currentY });

		// Note: The first `[]` of `path` represents the Y value and
		// the second `[]` represents the X value. If I don't make a note
		// of it I will forget later.
		switch (path[currentY - Y_OFFSET][currentX]) {
			case _.C:
			case _.I:
				delta = { x: 1, y: 0 };
				break;

			case _.E:
				delta = { x: 0, y: 1 };
				break;

			case _.K:
				delta = { x: 0, y: -1 };
				break;

			case _.A:
			case _.B:
				break;

			default:
				delta = { x: 1, y: 0 };
				break;
		}

		// increment the current tile by delta
		currentX += delta.x;
		currentY += delta.y;
	}

	return [...sequence, { x: endX, y: endY }];
}

export const returnFlyingSequence = (): Array<Phaser.Types.Math.Vector2Like> => {
	let sequence = [];
	const beginX: number = endpoints.begin.x;
	const beginY: number = endpoints.begin.y;
	const endX: number = endpoints.end.x;

	for (let i = beginX; i <= endX; i++) {
		sequence.push({ x: i, y: beginY });
	}

	return sequence;
}

export const returnMapData = (path: number[][]): number[][] => {
	return [
		[...topBar(40)],
		[...middle(40)],
		[...dividerTop(15)],
		[...dividerMiddle(15)],
		[...dividerMiddle(15)],
		[...dividerMiddle(15)],
		[...dividerMiddle(15)],
		[...dividerMiddle(15)],
		[...dividerMiddle(15)],
		[_.A, ...spacer(14), _.N, ...Array(23).fill(_.B), _.O],
		...path,
		[...dividerBottom(15)],
		[...middle(40)],
		[...middle(40)],
		[...middle(40)],
		[...bottomBar(40)],
	];
}

