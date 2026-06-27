import * as Phaser from 'phaser';
import { type WeaponDamageArgs, EventBus } from '../classes';
import { HEALTH } from '../constants';
import { Game } from '../game/scenes/Game';
import { getSpriteByPosition } from '../utils';

export type EnemyRecord = {
	id: string;
	sprite: Phaser.GameObjects.Sprite;
	progress: number;
	health: number;
}

export class EnemyManager extends Phaser.Plugins.ScenePlugin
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

	spawn (count = 4, position = 0)
	{
		const scene = this.scene as Game;
		
		if (position < 0) {
			position = 0;
		}

		for (let i = count; i > 0; i-- ) {
			const sprite = this.group.get(0, 0, 'sprites', getSpriteByPosition([6, 2]));
			//const geId = `e_${Math.random().toString(36).substring(2, 9)}`;
			const geId = ['clyde', 'inky', 'pinky', 'blinky'][i - 1];
			const health = 4;
			const progress = i - 1 + position;

			this._enemyRegistry.set(geId, {
				id: geId,
				sprite: sprite.setTint(HEALTH[Math.min(4, health)]),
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
	}

	move ()
	{
		const scene = this.scene as Game;

		this._enemyRegistry.forEach((v, k) => {
			const nextStep = v.progress + 1;

			if (nextStep === scene.mapSequence.length) {
				console.log('reached the base, that\'s a 50 DKP minus');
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
			enemy.sprite.destroy();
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

