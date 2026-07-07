import * as Phaser from 'phaser';
import { EventBus } from '../classes';
import { type EnemyData, enemyData } from '../data/enemyData';
import { Game } from '../game/scenes/Game';

export class EnemySpawner extends Phaser.Plugins.ScenePlugin
{
	waveCounter: number;
	enemyWaves: Array<Array<EnemyData>>;
	nextWave: Array<EnemyData>;
	canSpawnSabotager: boolean;
	canSpawnMover: boolean;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this.waveCounter = 0;
		this.canSpawnSabotager = false;
		this.canSpawnMover = false;
		this.enemyWaves = [
			Array(4).fill(enemyData[22]),
			Array(3).fill(enemyData[2]),
			Array(4).fill(enemyData[2]),
			[...Array(4).fill(enemyData[2]), enemyData[3]],
			Array(3).fill(enemyData[4]),
			Array(4).fill(enemyData[4]),
			[...Array(4).fill(enemyData[4]), enemyData[5]],
			Array(3).fill(enemyData[6]),
			Array(4).fill(enemyData[6]),
			[...Array(4).fill(enemyData[6]), enemyData[7]],
			Array(5).fill(enemyData[8]),
			[...Array(4).fill(enemyData[8]), enemyData[9]],
			Array(1).fill(enemyData[10]),
			[...Array(1).fill(enemyData[14]), ...Array(3).fill(enemyData[0]), ...Array(1).fill(enemyData[1])],
			Array(3).fill(enemyData[15]),
			[...Array(2).fill(enemyData[15]), enemyData[16]],
			Array(3).fill(enemyData[17]),
			[...Array(2).fill(enemyData[17]), enemyData[18]],
			Array(3).fill(enemyData[19]),
			[...Array(2).fill(enemyData[19]), enemyData[20]]
		];
	}

	create ()
	{
	}

	getNextWave ()
	{
		// give a chance to adjust enemy tier by 1
		const baseTier = Math.floor(this.waveCounter / 12);
		let tierAdjustment = 0;
		let cheater = 0.03;

		if (this.waveCounter > 3) {
		   	if (Math.random() < Math.max(0.70, 0.40 + cheater)) {
				tierAdjustment = 1;
				cheater = 0.03;
			} else {
				cheater += 0.03;
			}
		}

		// predetermine first four waves
		const initialWaves = [
			Array(3).fill(0),
			Array(4).fill(0),
			[...Array(4).fill(0), ...Array(1).fill(1)],
			[...Array(1).fill(14), ...Array(3).fill(0)],
		];

		return initialWaves[this.waveCounter].map((enemy) => enemyData[enemy + baseTier + tierAdjustment]);
	}

	spawn ()
	{
		EventBus.emit('spawn', {
			wave: this.getNextWave(),
			position: 0
		});
	}
}

