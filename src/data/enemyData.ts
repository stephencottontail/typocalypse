import { getSpriteByPosition } from '../utils';

export type EnemyData = {
	frame: number;
	health: number;
}

export const enemyData: Array<EnemyData> = [
	{ frame: getSpriteByPosition([6, 2]), health: 4 },
]

