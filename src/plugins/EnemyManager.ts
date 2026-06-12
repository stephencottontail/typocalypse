import * as Phaser from 'phaser';
import { EventBus } from '../classes/EventBus';
import { HEALTH } from '../constants/health';
import { Game } from '../game/scenes/Game';
import { getSpriteByPosition } from '../utils/getSpriteByPosition';

export type EnemyRecord = {
	id: string;
	sprite: Phaser.GameObjects.Sprite;
	progress: number;
	health: number;
}

class EnemyManager extends Phaser.Plugins.ScenePlugin
{
	_enemyRegistry: Map<string, EnemyRecord>;
	scene: Phaser.Scene;
	events: Phaser.Events.EventEmitter;
	group: Phaser.GameObjects.Group;
	MAX_SIZE: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this._enemyRegistry = new Map();
		this.MAX_SIZE = 12;
	}

	boot ()
	{
		this.events = EventBus;
	}

	create ()
	{
		const scene = this.scene as Game;

		this.group = scene.add.group({
			classType: Phaser.GameObjects.Sprite,
			maxSize: this.MAX_SIZE
		});
	}

	spawn ()
	{
		const scene = this.scene as Game;
		const sprite = this.group.get(0, 0, 'sprites', getSpriteByPosition([6, 2]));
		const geId = Math.random().toString(36).substring(2, 11)
		const health = 5;
		const progress = 0;

		this._enemyRegistry.set(geId, {
			id: geId,
			sprite: sprite.setTint(HEALTH[health - 1]),
			progress: progress,
			health: health
		});

		scene.gridEngine.addCharacter({
			id: geId,
			labels: ['enemy'],
			sprite: sprite,
			startPosition: scene.mapSequence[progress]
		});
	}

	move ()
	{
		const scene = this.scene as Game;

		this._enemyRegistry.forEach((v, k) => {
			const nextStep = v.progress + 1;

			this._enemyRegistry.set(k, {
				...v,
				progress: nextStep
			});

			if (nextStep === scene.mapSequence.length) {
				console.log('reached the base, that\'s a 50 DKP minus');
				this.remove(k);
				scene.temp = false;
			} else {
				scene.gridEngine.setPosition(k, scene.mapSequence[v.progress]);
			}
		});
	}

	remove (geId: string)
	{
		const scene = this.scene as Game;
		const enemy = this._enemyRegistry.get(geId);
		
		if (enemy !== undefined) {
			enemy.sprite.destroy();
			scene.gridEngine.removeCharacter(geId);
			this._enemyRegistry.delete(geId);
		}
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

export default EnemyManager;

