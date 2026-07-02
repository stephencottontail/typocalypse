import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';
import { DockedState, DeployedState, FiringState, ReloadingState, CooldownState } from './WeaponStates';
import { TILE_W, TILE_H, FLAME_AMMO, tickRate } from '../constants';
import { encodePositionToInteger, encodeRangeToIntegers } from '../utils';

export class IdleState extends WeaponState<'idle'>
{
	enter () 
	{
		const weapon = this.weapon as Flame;
		this.allowedStates = ['docked', 'firing', 'reloading', 'cooldown'];

		EventBus.emit('update-weapon-status', {
			weapon: this.weapon.key,
			newStatus: 'OUT'
		});

		EventBus.on('sabotage', (args) => {
			const { key } = args;

			if (key.includes('flame')) {
				const newRange = [
					[-1, -1],
					[-1, 0],
					[-1, +1]
				];
				weapon.isSabotaged = true;
				weapon.targetingRange.setSize(TILE_W, TILE_H * 3);
				weapon.targetingRange.x = TILE_W;
				weapon.affectedTiles = encodeRangeToIntegers(newRange, this.weapon.location);
			}
		});
		EventBus.on('clear-sabotage', () => {
			weapon.isSabotaged = false;
			weapon.targetingRange.setSize(TILE_W * 2, TILE_H * 3);
			weapon.targetingRange.x = 0;
			weapon.affectedTiles = encodeRangeToIntegers(this.weapon.range, this.weapon.location);
		});
	}
	update (time: number)
	{
		let heatDisplaySegments: number;

		if (time >= this.weapon.nextTickTime) {
			let geId = this.weapon.acquireTarget();

			this.weapon.heat += this.weapon.heatRate;
			heatDisplaySegments = Math.floor(this.weapon.heat / this.weapon.MAX_HEAT * this.weapon.HEAT_DISPLAY_SEGMENTS);
			EventBus.emit('update-heat-display', { 
				weapon: this.weapon.key, 
				heat: heatDisplaySegments
			});

			if (heatDisplaySegments >= 6) {
				EventBus.emit('log', {
					content: [
						['ALERT:'],
						[`  ${this.weapon.key.toUpperCase()} heat critical`],
						[`  VENT ${this.weapon.key.toUpperCase()} soon`]
					]
				});
			} else if (heatDisplaySegments == 4 || heatDisplaySegments == 5) {
				EventBus.emit('log', {
					content: [
						['WARN:'],
						[`  ${this.weapon.key.toUpperCase()} heat up`]
					]
				});
			}

			if (this.weapon.heat >= this.weapon.MAX_HEAT) {
				this.weapon.changeState('cooldown');
			}

			if (geId !== undefined) {
				this.weapon.changeState('firing', geId);
			}

			this.weapon.nextTickTime += this.weapon.tickRate;
		}
	}
	exit () {}
}

export class Flame extends Weapon
{
	targetingRange: Phaser.GameObjects.Rectangle;

	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		const sprite = scene.add.sprite(TILE_W * 2, TILE_H, 'sprites', frame).setOrigin(0);
		this.targetingRange = scene.add.rectangle(0, 0, TILE_W * 2, TILE_H * 3, color, 0.55).setOrigin(0);
		this.sprite = scene.add.container(0, 0, [this.targetingRange, sprite]).setActive(false).setVisible(false);
		scene.weaponLayer.add(this.sprite);

		this.isSabotaged = false;
		this.key = 'flame';
		this.tickRate = tickRate * 2.5;

		this.heat = 0;
		this.heatRate = 10;
		this.cooldownRate = 8;
		this.heatDisplayWarning = false;
		this.heatDisplayCritical = false;

		this.batteryUsage = {
			deploy: 6,
			reload: 10,
			ventPerTick: 10
		};

		this.ammo = FLAME_AMMO;
		this.maxAmmo = FLAME_AMMO;
		this.range = [
			[-2, -1], [-1, -1],
			[-2, 0], [-1, 0],
			[-2, +1], [-1, +1]
		];
		this.affectedTiles = new Set();

		this.states = {
			docked: new DockedState(this, 'docked'),
			deployed: new DeployedState(this, 'deployed'),
			idle: new IdleState(this, 'idle',),
			firing: new FiringState(this, 'firing'),
			reloading: new ReloadingState(this, 'reloading'),
			cooldown: new CooldownState(this, 'cooldown')
		}
		this.changeState('docked');

		this.acquireTarget = (): string[] | undefined => {
			let geIds = [];
			const registryValues = this.scene.enemyManager.getRegistry().values();
			let step = registryValues.next();

			while (!step.done) {
				const position = this.scene.mapSequence[step.value.progress];
				const key = encodePositionToInteger(position);

				if (this.affectedTiles.has(key)) {
					geIds.push(step.value.id);
				}

				step = registryValues.next();
			}

			if (geIds.length !== 0) {
				return geIds;
			}

			return undefined;
		}
	}
}

