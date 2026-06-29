import { getSpriteByPosition } from '../utils';

type AbilityData = {
	spawn: Array<number>;
	flying: boolean;
	sabotage: boolean;
}

type Ability = {
	[K in keyof AbilityData]: {
		name: K,
		data: AbilityData[K]
	}
}[keyof AbilityData]

export type EnemyData = {
	frame: number;
	letter: string;
	health: number;
	ability?: Ability;
}

export const enemyData: Array<EnemyData> = [
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', health: 4 }, // 0
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', health: 6 }, // 1
	{ frame: getSpriteByPosition([6, 14]), letter: 'n', health: 5 }, // 2
	{ frame: getSpriteByPosition([4, 14]), letter: 'N', health: 7 }, // 3
	{ frame: getSpriteByPosition([6, 13]), letter: 'm', health: 6 }, // 4
	{ frame: getSpriteByPosition([4, 13]), letter: 'M', health: 8 }, // 5
	{ frame: getSpriteByPosition([6, 7]), letter: 'g', health: 2 }, // 6
	{ frame: getSpriteByPosition([4, 7]), letter: 'G', health: 5, ability: { name: 'spawn', data: [6, 6, 6] } }, // 7
	{ frame: getSpriteByPosition([4, 0]), letter: '@', health: 8, ability: { name: 'spawn', data: [7, 6, 6, 6] } }, // 8
	{ frame: getSpriteByPosition([5, 9]), letter: 'Y', health: 3, ability: { name: 'sabotage', data: true } }, // 9
	{ frame: getSpriteByPosition([7, 0]), letter: 'p', health: 3, ability: { name: 'flying', data: true } }, // 10
	{ frame: getSpriteByPosition([5, 0]), letter: 'P', health: 5, ability: { name: 'flying', data: true } } // 11
]

