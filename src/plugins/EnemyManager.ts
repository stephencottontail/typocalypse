import * as Phaser from 'phaser';
import { EventBus } from '../classes/EventBus';
import * as Health from '../constants/health';
import { Game } from '../game/scenes/Game';
import { getSpriteByPosition } from '../utils/getSpriteByPosition';

export type EnemyRecord = {
	sprite: Phaser.GameObjects.Sprite;
	progress: number;
	health: number;
}

class EnemyManager extends Phaser.Plugins.ScenePlugin
{
	scene: Phaser.Scene;
	events: Phaser.Events.EventEmitter;
	enemyRegistry: Map<string, EnemyRecord>;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this.enemyRegistry = new Map();
	}

	boot ()
	{
		this.events = EventBus;
	}

	create ()
	{
		this.enemyRegistry.set('blinky', {
			sprite: this.scene.add.sprite(0, 0, 'sprites', getSpriteByPosition([6, 2])).setTint(Health.HEALTH_5),
			progress: 0,
			health: 5
		});
	}

	spawn ()
	{
		const scene = this.scene as Game;

		this.enemyRegistry.set('blinky', {
			sprite: this.scene.add.sprite(0, 0, 'sprites', getSpriteByPosition([6, 2])).setTint(Health.HEALTH_5),
			progress: 0,
			health: 5
		});
		const blinky = this.enemyRegistry.get('blinky');

		if (blinky !== undefined) {
			scene.gridEngine.addCharacter({
				id: 'blinky',
				labels: ['enemy'],
				sprite: blinky.sprite,
				startPosition: scene.mapSequence[blinky.progress]
			});
		}
	}

	move (geId: string)
	{
		const scene = this.scene as Game;
		const enemy = this.enemyRegistry.get(geId);

		if (enemy === undefined) {
			return;
		}

		const nextStep = enemy.progress += 1;

		this.enemyRegistry.set(geId, {
			...enemy,
			progress: nextStep
		});

		if (nextStep === scene.mapSequence.length - 1) {
			console.log('reached the base, that\'s a 50 DKP minus');
			this.remove('blinky');
			scene.temp = false;
		} else {
			scene.gridEngine.setPosition(geId, scene.mapSequence[enemy.progress]);
		}
	}

	remove (geId: string)
	{
		const scene = this.scene as Game;
		
		scene.gridEngine.removeCharacter(geId);
		this.enemyRegistry.delete(geId);
	}
}

export default EnemyManager;

