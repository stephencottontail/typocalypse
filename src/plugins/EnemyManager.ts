import * as Phaser from 'phaser';
import { type DeployArgs, type RecallArgs, type WeaponDamageArgs, EventBus } from '../classes';
import { GREEN, RED, towers } from '../constants';
import { type EnemyData, enemyData } from '../data/enemyData';
import { Game } from '../game/scenes/Game';
import { encodePositionToInteger, encodeRangeToIntegers } from '../utils';

export type EnemyRecord = {
	id: string;
	sprite: Phaser.GameObjects.Sprite;
	container: Phaser.GameObjects.Container;
	progress: number;
	currentHealth: number;
} & Omit<EnemyData, 'frame' | 'color'>; // frame => sprite

export class EnemyManager extends Phaser.Plugins.ScenePlugin
{
	_enemyRegistry: Map<string, EnemyRecord>;
	scene: Phaser.Scene;
	group: Phaser.GameObjects.Group;
	towerLocations: Map<'turret' | 'sword' | 'flame' | 'sniper', number>;
	waveCounter: number;
	enemyWaves: Array<Array<EnemyData>>;
	nextWave: Array<EnemyData>;
	MAX_SIZE: number;
	CURRENT_HEALTH: number;
	MAX_HEALTH: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this._enemyRegistry = new Map();
		this.towerLocations = new Map();
		this.MAX_SIZE = 12;
		this.CURRENT_HEALTH = GREEN;
		this.MAX_HEALTH = RED;

		this.waveCounter = 0;
		// TODO: split off by difficulty
		this.enemyWaves = [
			Array(4).fill(enemyData[22]),
			Array(3).fill(enemyData[0]),
			Array(4).fill(enemyData[0]),
			[...Array(4).fill(enemyData[0]), enemyData[1]],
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
			[...Array(1).fill(enemyData[14]), ...Array(3).fill(enemyData[0])],
			[...Array(1).fill(enemyData[14]), ...Array(3).fill(enemyData[0]), ...Array(1).fill(enemyData[1])],
			Array(3).fill(enemyData[15]),
			[...Array(2).fill(enemyData[15]), enemyData[16]],
			Array(3).fill(enemyData[17]),
			[...Array(2).fill(enemyData[17]), enemyData[18]],
			Array(3).fill(enemyData[19]),
			[...Array(2).fill(enemyData[19]), enemyData[20]]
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
	}

	makeWave (enemies: Array<number>): Array<EnemyData>
	{
		return enemies.map((enemy) => enemyData[enemy]);
	}

	setNextWave()
	{
		// first three waves are predetermined, random afterwards
		//const choice = this.waveCounter <= 2 ? this.waveCounter : Math.floor(Math.random() * this.enemyWaves.length);
		//const choice = 14;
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

		this.waveCounter++;
		this.setNextWave();
	}

	move ()
	{
		const scene = this.scene as Game;

		this._enemyRegistry.forEach((v, k) => {
			const isFlying = v?.ability !== undefined && v.ability.name === 'flying';
			const isSaboteur = v?.ability !== undefined && v.ability.name === 'sabotage';
			const sequence = isFlying ? scene.flyingSequence : scene.mapSequence;
			const increment = v?.ability !== undefined && v.ability.name === 'runner' ? 2 : 1;
			const nextStep = Math.min(sequence.length, v.progress + increment);

			if (isSaboteur) {
				const range = [
					[-1, -1], [0, -1], [+1, -1],
					[-1, +0], [0, 0], [+1, 0],
					[-1, +1], [0, +1], [+1, +1]
				];
				const affectedTiles = encodeRangeToIntegers(range, sequence[v.progress]);
				let affectedWeapons = [];

				for (const [key, value] of this.towerLocations) {
					const weapon = scene.weaponManager.getWeapon(key);

					if (affectedTiles.has(value) && weapon.isSabotaged == false) {
						affectedWeapons.push(key);
					}
				}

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
				if (enemy?.ability && enemy.ability.name === 'flying' && ! canHitFlying.includes(key)) {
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
					if (enemy?.ability && enemy.ability.name === 'spawn') {
						this.spawn(this.makeWave(enemy.ability.data), enemy.progress);
					}

					this.remove(enemy);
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
}

