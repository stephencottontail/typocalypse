import { getSpriteByPosition } from '../utils/getSpriteByPosition';

// _: null
// A: VERTICAL_WALL
// B: HORIZONTAL_WALL
// C: TOP_LEFT
// D: TOP_T
// E: TOP_RIGHT
// F: LEFT_T
// G: CROSS
// H: RIGHT_T
// I: BOTTOM_LEFT
// J: BOTTOM_T
// K: BOTTOM_RIGHT
// L: INDICATOR
// M: ENDPOINT

export const _: number = 0;
export const A: number = getSpriteByPosition([8, 0]);
export const B: number = getSpriteByPosition([8, 1]);
export const C: number = getSpriteByPosition([10, 3]);
export const D: number = getSpriteByPosition([10, 4]);
export const E: number = getSpriteByPosition([10, 5]);
export const F: number = getSpriteByPosition([11, 3]);
export const G: number = getSpriteByPosition([11, 4]);
export const H: number = getSpriteByPosition([11, 5]);
export const I: number = getSpriteByPosition([12, 3]);
export const J: number = getSpriteByPosition([12, 4]);
export const K: number = getSpriteByPosition([12, 5]);
export const L: number = getSpriteByPosition([0, 10]);
export const M: number = getSpriteByPosition([1, 0]);

