import { getSpriteByPosition } from '../utils';

export type EnemyData = {
	frame: number;
	letter: string;
	health: number;
}

export const enemyData: Array<EnemyData> = [
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', health: 4 },
]

