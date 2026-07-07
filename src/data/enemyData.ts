import * as Phaser from 'phaser';
import { ENEMY_COLOR_1, ENEMY_COLOR_2, ENEMY_COLOR_3, ENEMY_COLOR_4 } from '../constants';
import { getSpriteByPosition } from '../utils';

//type AbilityMap = {
//	spawn: [number, number, number]; // or number[] if length doesn't matter
//	flying: boolean;
//	shield: boolean;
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

export const enemyData: Array<EnemyData> = [
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', color: ENEMY_COLOR_1, health: 3 }, // 0
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', color: ENEMY_COLOR_1, health: 5 }, // 1
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', color: ENEMY_COLOR_2, health: 4 }, // 2
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', color: ENEMY_COLOR_2, health: 6 }, // 3
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', color: ENEMY_COLOR_3, health: 5 }, // 4
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', color: ENEMY_COLOR_3, health: 7 }, // 5
	{ frame: getSpriteByPosition([6, 2]), letter: 'b', color: ENEMY_COLOR_4, health: 6 }, // 6
	{ frame: getSpriteByPosition([4, 2]), letter: 'B', color: ENEMY_COLOR_4, health: 8 }, // 7
	{ frame: getSpriteByPosition([6, 7]), letter: 'g', color: ENEMY_COLOR_2, health: 2 }, // 8
	{ frame: getSpriteByPosition([4, 7]), letter: 'G', color: ENEMY_COLOR_2, health: 4, ability: { name: 'spawn', data: [8, 8, 8] } }, // 9
	{ frame: getSpriteByPosition([4, 0]), letter: '@', color: ENEMY_COLOR_2, health: 6, ability: { name: 'spawn', data: [9, 8, 8, 8] } }, // 10
	{ frame: getSpriteByPosition([6, 7]), letter: 'g', color: ENEMY_COLOR_4, health: 3 }, // 11
	{ frame: getSpriteByPosition([4, 7]), letter: 'G', color: ENEMY_COLOR_4, health: 5, ability: { name: 'spawn', data: [11, 11, 11] } }, // 12
	{ frame: getSpriteByPosition([4, 0]), letter: '@', color: ENEMY_COLOR_4, health: 7, ability: { name: 'spawn', data: [12, 11, 11, 11] } }, // 13
	{ frame: getSpriteByPosition([5, 9]), letter: 'Y', color: ENEMY_COLOR_3, health: 3, ability: { name: 'sabotage', data: true } }, // 14
	{ frame: getSpriteByPosition([7, 0]), letter: 'p', color: ENEMY_COLOR_1, health: 3, ability: { name: 'flying', data: true } }, // 15
	{ frame: getSpriteByPosition([5, 0]), letter: 'P', color: ENEMY_COLOR_1, health: 5, ability: { name: 'flying', data: true } }, // 16
	{ frame: getSpriteByPosition([7, 0]), letter: 'p', color: ENEMY_COLOR_2, health: 4, ability: { name: 'flying', data: true } }, // 17
	{ frame: getSpriteByPosition([5, 0]), letter: 'P', color: ENEMY_COLOR_2, health: 6, ability: { name: 'flying', data: true } }, // 18
	{ frame: getSpriteByPosition([7, 0]), letter: 'p', color: ENEMY_COLOR_3, health: 5, ability: { name: 'flying', data: true } }, // 19
	{ frame: getSpriteByPosition([5, 0]), letter: 'P', color: ENEMY_COLOR_3, health: 7, ability: { name: 'flying', data: true } }, // 20
	{ frame: getSpriteByPosition([6, 10]), letter: 'j', color: ENEMY_COLOR_2, health: 1, ability: { name: 'runner', data: true } }, // 21
	{ frame: getSpriteByPosition([6, 10]), letter: 'j', color: ENEMY_COLOR_4, health: 3, ability: { name: 'runner', data: true } }, // 22
]

