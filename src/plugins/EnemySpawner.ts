import * as Phaser from 'phaser';
import { EventBus } from '../classes';
import { type EnemyData, enemyData } from '../data/enemyData';
import { Game } from '../game/scenes/Game';

export class EnemySpawner extends Phaser.Plugins.ScenePlugin
{
	waveCounter: number;
	nextWave: Array<EnemyData>;
	canSpawnSaboteur: boolean;
	canSpawnMover: boolean;
	GRUNT: number;
	LEADER: number;
	SPAWNER: number;
	SABOTEUR: number;
	FLYER: number;
	FLYING_LEADER: number;
	RUNNER: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this.waveCounter = 0;
		this.GRUNT = 0;
		this.LEADER = 4;
		this.SPAWNER = 8;
		this.SABOTEUR = 20;
		this.FLYER = 24;
		this.FLYING_LEADER = 28;
		this.RUNNER = 32;
		this.canSpawnSaboteur = false;
		this.canSpawnMover = false;
		this.nextWave = this.getNextWave();
	}

	getNextWave (): Array<EnemyData>
	{
		// enemy groups
		const grunts = [
			[this.GRUNT, this.GRUNT],
			[this.GRUNT, this.GRUNT, this.GRUNT]
		];
		const gruntLeaders = [
			[this.GRUNT, this.GRUNT],
			[this.GRUNT, this.LEADER],
			[this.LEADER],
			[this.LEADER, this.LEADER]
		];
		const spawners = [
			[this.SPAWNER, this.SPAWNER + 4],
			[this.SPAWNER, this.SPAWNER, this.SPAWNER + 4]
		];
		const saboteur = [
			[this.SABOTEUR]
		];
		const flyers = [
			[this.FLYER, this.FLYER]
		];
		const flyingLeaders = [
			[this.FLYER, this.FLYING_LEADER],
			[this.FLYING_LEADER]
		];
		const runners = [
			[this.RUNNER, this.RUNNER, this.RUNNER, this.RUNNER, this.RUNNER]
		];
		const initialWaves = [
			Array(3).fill(this.GRUNT),
			Array(4).fill(this.GRUNT),
			[...Array(4).fill(this.GRUNT), ...Array(1).fill(this.LEADER)],
			[...Array(1).fill(this.SABOTEUR), ...Array(3).fill(this.GRUNT)],
			[...Array(5).fill(this.RUNNER)]
		];
		const specialWaves = [
			[this.SPAWNER + 8],
			[this.SPAWNER + 8],
			[this.SPAWNER + 8],
			[this.SPAWNER + 8]
		];

		// give a chance to adjust enemy tier by 1
		const baseTier = Math.floor(this.waveCounter / 12);
		let baseAdjustmentChance = 0.40;
		let cheater = 0.03;
		let tierAdjustment = 0;

		if (this.waveCounter > 5) {
		   	if (Math.random() < Math.max(0.70, baseAdjustmentChance)) {
				tierAdjustment = 1;
				baseAdjustmentChance = 0.40;
			} else {
				baseAdjustmentChance += cheater;
			}
		}

		// first five waves are predetermined (and are exempt from tier adjusting)
		if (this.waveCounter <= 4) {
			this.waveCounter++;
			return initialWaves[this.waveCounter - 1].map((enemy) => enemyData[enemy + baseTier + tierAdjustment]);
		}

		if (this.waveCounter % 12 === 0) {
			const choice = Math.min(4, Math.floor(this.waveCounter / 12));

			this.waveCounter++;
			return specialWaves[choice - 1].map((enemy) => enemyData[enemy + baseTier + tierAdjustment]);
		}

		if (this.waveCounter % 2 === 0) {
			if (this.canSpawnSaboteur === false) {
				this.canSpawnSaboteur = true;
			} else {
				if (Math.random() < 0.45) {
					this.waveCounter++;
					return [
						...saboteur[0],
						...grunts[0],
						...gruntLeaders[Math.floor(Math.random() * gruntLeaders.length)]
					].map((enemy) => enemyData[enemy + baseTier + tierAdjustment]);

					this.canSpawnSaboteur = false;
				}
			}
		}

		if (this.waveCounter % 2 !== 0) {
			if (this.canSpawnMover === false) {
				this.canSpawnMover = true;
			} else {
				const choice = Math.random();

				if (choice < 0.30) {
					this.waveCounter++;
					this.canSpawnMover = false;

					return [
						...runners[0]
					].map((enemy) => enemyData[enemy + baseTier + tierAdjustment]);
				}

				if (choice < 0.60) {
					this.waveCounter++;
					this.canSpawnMover = false;

					return [
						...flyers[0],
						...flyingLeaders[Math.floor(Math.random() * flyingLeaders.length)]
					].map((enemy) => enemyData[enemy + baseTier + tierAdjustment]);
				}
			}
		}

		// fallthrough if nothing else matches
		this.waveCounter++;
		if (Math.random() < 0.35) {
			return [
				...spawners[Math.floor(Math.random() * spawners.length)]
			].map((enemy) => enemyData[enemy + baseTier + tierAdjustment]);
		} else {
			return [
				...grunts[Math.floor(Math.random() * grunts.length)],
				...gruntLeaders[Math.floor(Math.random() * gruntLeaders.length)]
			].map((enemy) => enemyData[enemy + baseTier + tierAdjustment]);
		}
	}

	logIncoming ()
	{
		const logString: string = this.nextWave.map(data => data.letter).join('');

		EventBus.emit('log', {
			content: [[`${logString} approaching...`]]
		});
	}

	spawn ()
	{
		EventBus.emit('spawn', {
			wave: this.nextWave,
			position: 0
		});

		this.nextWave = this.getNextWave();
	}
}

