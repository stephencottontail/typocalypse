import * as Phaser from 'phaser';
import { ENEMY_COLOR_1, ENEMY_COLOR_2, ENEMY_COLOR_3, ENEMY_COLOR_4 } from '../constants';
import { getSpriteByPosition } from '../utils';

//type AbilityMap = {
//	spawn: Array<number>; // or number[] if length doesn't matter
//	flying: boolean;
//	sbotage: boolean;
//	shield: number;
//	runner: number;
//};
//
//type Abilities = Partial<AbilityMap>;

type AbilityData = {
	spawn: Array<number>;
	flying: boolean;
	sabotage: boolean;
	runner: boolean;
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
	color: number;
	ability?: Ability;
}

export type EnemyRecord = {
	id: string;
	sprite: Phaser.GameObjects.Sprite;
	container: Phaser.GameObjects.Container;
	progress: number;
	currentHealth: number;
} & Omit<EnemyData, 'frame' | 'color'>; // frame => sprite

// we want to keep 4 enemy definitions per type, even if it means
// doubling up in some cases, so we can apply the same tier
// calculations for each group
export const enemyData: Array<EnemyData> = [
	// GRUNTS = 0
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', color: ENEMY_COLOR_1, health: 3 },
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', color: ENEMY_COLOR_2, health: 4 },
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', color: ENEMY_COLOR_3, health: 5 },
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', color: ENEMY_COLOR_4, health: 6 },
	// LEADERS = 4
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', color: ENEMY_COLOR_2, health: 5 },
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', color: ENEMY_COLOR_2, health: 5 },
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', color: ENEMY_COLOR_3, health: 6 },
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', color: ENEMY_COLOR_4, health: 7 },
	// SPAWNERS = 8
	{ frame: getSpriteByPosition([6, 7]), letter: 'g', color: ENEMY_COLOR_2, health: 2 },
	{ frame: getSpriteByPosition([6, 7]), letter: 'g', color: ENEMY_COLOR_2, health: 2 },
	{ frame: getSpriteByPosition([6, 7]), letter: 'g', color: ENEMY_COLOR_4, health: 3 },
	{ frame: getSpriteByPosition([6, 7]), letter: 'g', color: ENEMY_COLOR_4, health: 3 },
	// MIDDLE = 12
	{ frame: getSpriteByPosition([4, 7]), letter: 'G', color: ENEMY_COLOR_2, health: 4, ability: { name: 'spawn', data: [8, 8, 8] } },
	{ frame: getSpriteByPosition([4, 7]), letter: 'G', color: ENEMY_COLOR_2, health: 4, ability: { name: 'spawn', data: [8, 8, 8] } },
	{ frame: getSpriteByPosition([4, 7]), letter: 'G', color: ENEMY_COLOR_4, health: 5, ability: { name: 'spawn', data: [9, 9, 9] } },
	{ frame: getSpriteByPosition([4, 7]), letter: 'G', color: ENEMY_COLOR_4, health: 5, ability: { name: 'spawn', data: [9, 9, 9] } },
	// BIG = 16
	{ frame: getSpriteByPosition([4, 0]), letter: '@', color: ENEMY_COLOR_2, health: 6, ability: { name: 'spawn', data: [10, 8, 8, 8] } },
	{ frame: getSpriteByPosition([4, 0]), letter: '@', color: ENEMY_COLOR_2, health: 6, ability: { name: 'spawn', data: [10, 8, 8, 8] } },
	{ frame: getSpriteByPosition([4, 0]), letter: '@', color: ENEMY_COLOR_4, health: 7, ability: { name: 'spawn', data: [11, 9, 9, 9] } },
	{ frame: getSpriteByPosition([4, 0]), letter: '@', color: ENEMY_COLOR_4, health: 7, ability: { name: 'spawn', data: [11, 9, 9, 9] } },
	// SABOTAGERS = 20
	{ frame: getSpriteByPosition([5, 9]), letter: 'Y', color: ENEMY_COLOR_4, health: 3, ability: { name: 'sabotage', data: true } },
	{ frame: getSpriteByPosition([5, 9]), letter: 'Y', color: ENEMY_COLOR_4, health: 3, ability: { name: 'sabotage', data: true } },
	{ frame: getSpriteByPosition([5, 9]), letter: 'Y', color: ENEMY_COLOR_4, health: 3, ability: { name: 'sabotage', data: true } },
	{ frame: getSpriteByPosition([5, 9]), letter: 'Y', color: ENEMY_COLOR_4, health: 3, ability: { name: 'sabotage', data: true } },
	// FLYERS = 24
	{ frame: getSpriteByPosition([7, 0]), letter: 'p', color: ENEMY_COLOR_1, health: 3, ability: { name: 'flying', data: true } },
	{ frame: getSpriteByPosition([7, 0]), letter: 'p', color: ENEMY_COLOR_2, health: 4, ability: { name: 'flying', data: true } },
	{ frame: getSpriteByPosition([7, 0]), letter: 'p', color: ENEMY_COLOR_2, health: 4, ability: { name: 'flying', data: true } },
	{ frame: getSpriteByPosition([7, 0]), letter: 'p', color: ENEMY_COLOR_3, health: 5, ability: { name: 'flying', data: true } },
	// FLYING LEADERS = 28
	{ frame: getSpriteByPosition([5, 0]), letter: 'P', color: ENEMY_COLOR_1, health: 5, ability: { name: 'flying', data: true } },
	{ frame: getSpriteByPosition([5, 0]), letter: 'P', color: ENEMY_COLOR_2, health: 6, ability: { name: 'flying', data: true } },
	{ frame: getSpriteByPosition([5, 0]), letter: 'P', color: ENEMY_COLOR_2, health: 6, ability: { name: 'flying', data: true } },
	{ frame: getSpriteByPosition([5, 0]), letter: 'P', color: ENEMY_COLOR_3, health: 7, ability: { name: 'flying', data: true } },
	// RUNNERS = 32
	{ frame: getSpriteByPosition([6, 10]), letter: 'j', color: ENEMY_COLOR_2, health: 1, ability: { name: 'runner', data: true } },
	{ frame: getSpriteByPosition([6, 10]), letter: 'j', color: ENEMY_COLOR_2, health: 1, ability: { name: 'runner', data: true } },
	{ frame: getSpriteByPosition([6, 10]), letter: 'j', color: ENEMY_COLOR_2, health: 1, ability: { name: 'runner', data: true } },
	{ frame: getSpriteByPosition([6, 10]), letter: 'j', color: ENEMY_COLOR_4, health: 3, ability: { name: 'runner', data: true } },
]

