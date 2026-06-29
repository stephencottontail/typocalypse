import * as Phaser from 'phaser';
import { type WeaponDamageArgs, EventBus } from '../classes';
import { HEALTH } from '../constants';
import { Game } from '../game/scenes/Game';
import { type EnemyData, enemyData } from '../data/enemyData';

export type EnemyRecord = {
	id: string;
	sprite: Phaser.GameObjects.Sprite;
	progress: number;
} & Omit<EnemyData, 'frame'>; // frame => sprite

export class EnemyManager extends Phaser.Plugins.ScenePlugin
{
	_enemyRegistry: Map<string, EnemyRecord>;
	scene: Phaser.Scene;
	events: Phaser.Events.EventEmitter;
	group: Phaser.GameObjects.Group;
	waveCounter: number;
	enemyWaves: Array<Array<EnemyData>>;
	nextWave: Array<EnemyData>;
	MAX_SIZE: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this._enemyRegistry = new Map();
		this.MAX_SIZE = 12;

		this.waveCounter = 0;
		this.enemyWaves = [
			Array(3).fill(enemyData[0]),
			Array(4).fill(enemyData[0]),
			[...Array(4).fill(enemyData[0]), enemyData[1]],
			Array(3).fill(enemyData[2]),
			Array(4).fill(enemyData[2]),
			[...Array(4).fill(enemyData[2]), enemyData[3]],
			Array(3).fill(enemyData[4]),
			Array(4).fill(enemyData[4]),
			[...Array(4).fill(enemyData[4]), enemyData[5]],
			Array(5).fill(enemyData[6]),
			[...Array(4).fill(enemyData[6]), enemyData[7]],
			Array(1).fill(enemyData[8]),
			Array(3).fill(enemyData[10]),
			[...Array(2).fill(enemyData[10]), enemyData[11]],
			[...Array(1).fill(enemyData[9]), ...Array(3).fill(enemyData[0])],
			[...Array(1).fill(enemyData[9]), ...Array(3).fill(enemyData[0]), ...Array(1).fill(enemyData[1])]

		];
		this.setNextWave();
	}

	create ()
	{
		const scene = this.scene as Game;

		this.group = scene.add.group({
			classType: Phaser.GameObjects.Sprite,
			maxSize: this.MAX_SIZE
		});

		EventBus.on('damage', (args: WeaponDamageArgs) => {
			this.assignDamage(args);
		});
	}

	setNextWave()
	{
		// first three waves are predetermined, random afterwards
		//const choice = this.waveCounter <= 2 ? this.waveCounter : Math.floor(Math.random() * this.enemyWaves.length);
		const choice = this.waveCounter;

		this.nextWave = this.enemyWaves[choice];
	}

	logIncoming ()
	{
		const logString: string = this.nextWave.map(data => data.letter).join('');

		EventBus.emit('log', {
			content: [[`${logString} approaching...`]]
		});
	}

	spawn (wave = this.nextWave, position = 0)
	{
		const scene = this.scene as Game;
		const count = wave.length;
		
		if (position < 0) {
			position = 0;
		}

		for (let i = count; i > 0; i-- ) {
			const sprite = this.group.get(0, 0, 'sprites', this.nextWave[i - 1].frame);
			const geId = `e_${Math.random().toString(36).substring(2, 9)}`;
			const health = wave[i - 1].health
			const progress = i - 1 + position;

			sprite.setFrame(wave[i - 1].frame);
			sprite.setTint(HEALTH[4]);
			sprite.setActive(true);
			sprite.setVisible(true);

			this._enemyRegistry.set(geId, {
				id: geId,
				sprite: sprite,
				letter: wave[i - 1].letter,
				progress: i - 1 + position,
				health: health
			});

			scene.gridEngine.addCharacter({
				id: geId,
				labels: ['enemy'],
				sprite: sprite,
				startPosition: scene.mapSequence[progress]
			});
		}

		this.waveCounter++;
		this.setNextWave();
	}

	move ()
	{
		const scene = this.scene as Game;

		this._enemyRegistry.forEach((v, k) => {
			const nextStep = v.progress + 1;

			if (nextStep === scene.mapSequence.length) {
				console.log('reached the base, that\'s a 50 DKP minus');
				EventBus.emit('update-battery', 50);
				this.removeAll();

				return;
			}

			scene.gridEngine.setPosition(k, scene.mapSequence[nextStep]);
			this._enemyRegistry.set(k, {
				...v,
				progress: nextStep
			});
		});
	}

	assignDamage (args: WeaponDamageArgs)
	{
		const { key, geId } = args;
		const scene = this.scene as Game;
		const registry = this.getRegistry();

		console.log(key);
		console.log('damage', geId);
		geId.forEach((id) => {
			const enemy = registry.get(id);

			if (enemy !== undefined) {
				const newHealth = enemy.health -= 1;
				scene.cameras.main.shake(115, 0.015);

				if (newHealth <= 0) {
					this.remove(enemy.id);
				} else {
					registry.set(enemy.id, {
						...enemy,
						health: newHealth
					});

					this.setRegistry(registry);
					enemy.sprite.setTint(HEALTH[Math.min(4, newHealth)]);
				}
			}
		});
	}

	remove (geId: string)
	{
		const scene = this.scene as Game;
		const enemy = this._enemyRegistry.get(geId);
		
		if (enemy !== undefined) {
			this.group.killAndHide(enemy.sprite);
			scene.gridEngine.removeCharacter(geId);
			this._enemyRegistry.delete(geId);
		}
	}

	removeAll ()
	{
		this._enemyRegistry.forEach((_v, k) => {
			this.remove(k);
		});
	}

	getRegistry (): Map<string, EnemyRecord>
	{
		return this._enemyRegistry;
	}

	setRegistry (registry: Map<string, EnemyRecord>)
	{
		this._enemyRegistry = registry;
	}
}

