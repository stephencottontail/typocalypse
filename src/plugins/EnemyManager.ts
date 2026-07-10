import * as Phaser from 'phaser';
import { type SpawnArgs, type DeployArgs, type RecallArgs, type WeaponDamageArgs, EventBus } from '../classes';
import { GREEN, RED, towers } from '../constants';
import { type EnemyData, type EnemyRecord, enemyData } from '../data/enemyData';
import { Game } from '../game/scenes/Game';
import { EnemySpawner } from '../plugins';
import { type Weapons } from '../types';
import { encodePositionToInteger, encodeRangeToIntegers } from '../utils';

export class EnemyManager extends Phaser.Plugins.ScenePlugin
{
	_enemyRegistry: Map<string, EnemyRecord>;
	scene: Game;
	group: Phaser.GameObjects.Group;
	enemySpawner: EnemySpawner;
	towerLocations: Map<'turret' | 'sword' | 'flame' | 'sniper', number>;
	nextWave: Array<EnemyData>;
	CURRENT_HEALTH: number;
	MAX_HEALTH: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this._enemyRegistry = new Map();
		this.towerLocations = new Map();
		this.CURRENT_HEALTH = GREEN;
		this.MAX_HEALTH = RED;

		this.enemySpawner = this.scene.enemySpawner;
	}

	create ()
	{
		this.group = this.scene.add.group({
			classType: Phaser.GameObjects.Sprite
		});

		EventBus.on('damage', (args: WeaponDamageArgs) => {
			this.assignDamage(args);
		});
		EventBus.on('deploy', (args: DeployArgs) => {
			const { key, location } = args;
			const position = towers[location];

			if (this.towerLocations.has(key)) {
				this.towerLocations.delete(key);
			}

			this.towerLocations.set(key, encodePositionToInteger(position));
		});
		EventBus.on('recall', (args: RecallArgs) => {
			if (this.towerLocations.has(args.key)) {
				this.towerLocations.delete(args.key);
			}
		});
		EventBus.on('spawn', (args: SpawnArgs) => {
			const { wave, position } = args;

			this.nextWave = wave;
			this.spawn(wave, position);
		});
	}

	makeWave (enemies: Array<number>): Array<EnemyData>
	{
		return enemies.map((enemy) => enemyData[enemy]);
	}

	spawn (wave = this.nextWave, position = 0)
	{
		const scene = this.scene as Game;
		const count = wave.length;
		
		if (position < 0) {
			position = 0;
		}

		for (let i = 0; i < count; i++) {
			const geId = `e_${Math.random().toString(36).substring(2, 9)}`;
			const health = wave[i].health;
			const progress = i + position;
			const sprite = this.group.get(0, 0, 'sprites', this.nextWave[i].frame);
			const maxHealthBar = scene.add.rectangle(4, -1, 6, 2, this.MAX_HEALTH).setName('max').setAlpha(0);
			const currentHealthBar = scene.add.rectangle(4, -1, 6, 2, this.CURRENT_HEALTH).setName('current').setAlpha(0);
			const container = scene.add.container(0, 0, [sprite, maxHealthBar, currentHealthBar]);

			sprite.setFrame(wave[i].frame);
			sprite.setTint(wave[i].color);
			sprite.setActive(true);
			sprite.setVisible(true);
			sprite.setPosition(+4, +4);
			scene.enemyLayer.add(container);

			this._enemyRegistry.set(geId, {
				id: geId,
				sprite: sprite,
				container: container,
				letter: wave[i].letter,
				progress: progress,
				health: health,
				currentHealth: health,
				ability: wave[i].ability
			});

			scene.gridEngine.addCharacter({
				id: geId,
				labels: ['enemy'],
				container: container,
				startPosition: scene.mapSequence[progress]
			});
		}
	}

	move ()
	{
		const scene = this.scene as Game;

		this._enemyRegistry.forEach((v, k) => {
			const ability = v.ability ?? undefined;
			// TODO: could probably elimiate these variables
			const isFlying = v.ability !== undefined && v.ability.flying === true;
			const isSaboteur = v.ability !== undefined && v.ability.sabotage === true;
			const increment = v.ability !== undefined && v.ability.runner === true ? 2 : 1;
			const sequence = isFlying ? scene.flyingSequence : scene.mapSequence;
			const nextStep = Math.min(sequence.length, v.progress + increment);

			if (ability?.heat && Math.random() < ability.heat) {
				const weapons = this.getAffectedWeapons(sequence[v.progress]);

				if (weapons.length !== 0) {
					weapons.forEach((key) => {
						const weapon = this.scene.weaponManager.getWeapon(key);

						// TODO: works but we now need a utility function to handle heat
						weapon.heat += 10;
					});
				}
			}

			if (isSaboteur) {
				const weapons = this.getAffectedWeapons(sequence[v.progress]);
				const affectedWeapons = weapons.filter((weapon) => {
					return this.scene.weaponManager.getWeapon(weapon).isSabotaged === false;
				});

				if (affectedWeapons.length !== 0) {
					EventBus.emit('sabotage', { key: affectedWeapons });
					return;
				}
			}

			if (nextStep === sequence.length) {
				console.log('reached the base, that\'s a 50 DKP minus');
				//EventBus.emit('update-battery', 50);
				this.removeAll();

				return;
			}

			scene.gridEngine.setPosition(k, sequence[nextStep]);
			this._enemyRegistry.set(k, {
				...v,
				progress: nextStep
			});
		});
	}

	assignDamage (args: WeaponDamageArgs)
	{
		const { key, geId, damage } = args;
		const scene = this.scene as Game;
		const registry = this.getRegistry();
		const canHitFlying = ['primary', 'turret', 'sniper'];
		const assignedDamage = damage ?? 1;

		geId.forEach((id) => {
			const enemy = registry.get(id);
			
			if (enemy !== undefined) {
				if (enemy?.ability && Object.keys(enemy.ability).includes('flying') && ! canHitFlying.includes(key)) {
					console.log(`weapon ${key} cannot hit flying enemies`);
					return;
				}

				const currentHealthBar: Phaser.GameObjects.Rectangle = enemy.container.getByName('current');
				const maxHealthBar: Phaser.GameObjects.Rectangle = enemy.container.getByName('max');
				const newHealth = enemy.currentHealth -= assignedDamage;
				currentHealthBar.width = Math.floor((newHealth / enemy.health) * 6);
				currentHealthBar.setAlpha(0.85);
				maxHealthBar.setAlpha(0.85);
				scene.cameras.main.shake(115, 0.015);

				if (newHealth <= 0) {
					this.remove(enemy);

					if (enemy?.ability && enemy.ability.spawn) {
						const currentCount = this.getEnemyCount();
						const repositionAmount = Math.min(enemy.ability.spawn.length, enemy.progress - currentCount);
						this.reposition(repositionAmount, this.scene.mapSequence);
						this.spawn(this.makeWave(enemy.ability.spawn), enemy.progress - repositionAmount);
					}
				} else {
					registry.set(enemy.id, {
						...enemy,
						currentHealth: newHealth
					});

					this.setRegistry(registry);
				}
			}
		});
	}

	reposition (delta: number, sequence: Array<Phaser.Types.Math.Vector2Like>)
	{
		this._enemyRegistry.forEach((v, k) => {
			const newPosition = v.progress - delta;

			this.scene.gridEngine.setPosition(k, sequence[newPosition]);
			this._enemyRegistry.set(k, {
				...v,
				progress: newPosition
			});
		});
	}

	remove (enemy: EnemyRecord)
	{
		const scene = this.scene as Game;

		scene.gridEngine.removeCharacter(enemy.id);
		enemy.container.destroy();
		this.group.killAndHide(enemy.sprite);
		this._enemyRegistry.delete(enemy.id);
	}

	removeAll ()
	{
		this._enemyRegistry.forEach((v) => {
			this.remove(v);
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

	getEnemyCount ()
	{
		return this._enemyRegistry.size;
	}

	getAffectedWeapons (position: Phaser.Types.Math.Vector2Like): Array<Weapons>
	{
		const range = [
			[-1, -1], [0, -1], [+1, -1],
			[-1, +0], [0, 0], [+1, 0],
			[-1, +1], [0, +1], [+1, +1]
		];
		const affectedTiles = encodeRangeToIntegers(range, position);
		const affectedWeapons: Array<Weapons> = [];

		for (const [key, value] of this.towerLocations) {
			if (affectedTiles.has(value)) {
				affectedWeapons.push(key);
			}
		}

		return affectedWeapons;
	}
}

