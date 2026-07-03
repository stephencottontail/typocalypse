import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';
import { DockedState, DeployedState, FiringState, ReloadingState } from './WeaponStates';
import { TILE_W, TILE_H, TURRET_AMMO, tickRate } from '../constants';
import { encodePositionToInteger } from '../utils';

class IdleState extends WeaponState<'idle'>
{
	enter () 
	{
		this.allowedStates = ['docked', 'firing', 'reloading', 'cooldown'];

		EventBus.emit('update-weapon-status', {
			weapon: this.weapon.key,
			newStatus: 'OUT'
		});
	}
	update (time: number)
	{
		let heatDisplaySegments: number;

		if (time >= this.weapon.nextTickTime) {
			let geId = this.weapon.acquireTarget();

			this.weapon.heat += this.weapon.isSabotaged ? this.weapon.heatRate * 2 : this.weapon.heatRate;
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

			this.weapon.nextTickTime += this.weapon.tickRate * tickRate;
		}
	}
	exit () {}
}

class CooldownState extends WeaponState<'cooldown'>
{
	enter ()
	{
		this.allowedStates = ['idle'];

		EventBus.emit('update-weapon-status', {
			weapon: this.weapon.key,
			newStatus: 'COOL'
		});
		EventBus.emit('log', {
			content: [[`Venting ${this.weapon.key.toUpperCase()}...`]]
		});

		this.weapon.heatDisplayWarning = false;
		this.weapon.heatDisplayCritical = false;
	}
	update (time: number)
	{
		const cooldownRate = this.weapon.isSabotaged ? Math.floor(this.weapon.cooldownRate * 0.75) : this.weapon.cooldownRate;

		if (time >= this.weapon.nextTickTime) {
			this.weapon.heat = Math.max(0, this.weapon.heat - cooldownRate);
			EventBus.emit('update-heat-display', { 
				weapon: this.weapon.key, 
				heat: Math.floor((this.weapon.heat / this.weapon.MAX_HEAT) * this.weapon.HEAT_DISPLAY_SEGMENTS)
			});

			EventBus.emit('update-battery', this.weapon.batteryUsage.ventPerTick);
			if (this.weapon.heat === 0) {
				this.weapon.changeState('idle');
			}

			this.weapon.nextTickTime += this.weapon.tickRate * tickRate;
		}
	}
	exit ()
	{
		EventBus.emit('log', {
			content: [[`${this.weapon.key.toUpperCase()} VENT complete`]]
		});
	}
}

export class Turret extends Weapon
{
	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		const sprite = scene.add.sprite(TILE_W, 0, 'sprites', frame).setOrigin(0);
		const targetingRange = scene.add.rectangle(0, 0, TILE_W * 3, TILE_H * 4, color, 0.55).setOrigin(0);
		this.sprite = scene.add.container(0, 0, [targetingRange, sprite]).setActive(false).setVisible(false);
		scene.weaponLayer.add(this.sprite);

		this.isSabotaged = false;
		this.key = 'turret';
		this.tickRate = 2;

		this.heat = 0;
		this.heatRate = 8;
		this.cooldownRate = 8;
		this.heatDisplayWarning = false;
		this.heatDisplayCritical = false;

		this.batteryUsage = {
			deploy: 6,
			reload: 6,
			ventPerTick: 9
		};

		this.ammo = TURRET_AMMO;
		this.maxAmmo = TURRET_AMMO;
		this.range = [
			[-1, +0], [0, 0], [+1, 0],
			[-1, +1], [0, +1], [+1, +1],
			[-1, +2], [0, +2], [+1, +2],
			[-1, +3], [0, +3], [+1, +3]
		];
		this.affectedTiles = new Set();

		this.states = {
			docked: new DockedState(this, 'docked'),
			deployed: new DeployedState(this, 'deployed'),
			idle: new IdleState(this, 'idle',),
			firing: new FiringState(this, 'firing'),
			reloading: new ReloadingState(this, 'reloading'),
			cooldown: new CooldownState(this, 'cooldown'),
		}
		this.changeState('docked');

		this.acquireTarget = (): string[] | undefined => {
			let geId = '';
			const enemies = [...this.scene.enemyManager.getRegistry().values()].reverse();

			for (let i = 0; i < enemies.length; i++) {
				const position = this.scene.mapSequence[enemies[i].progress];
				const key = encodePositionToInteger(position);

				if (this.affectedTiles.has(key)) {
					geId = enemies[i].id;
					break;
				}
			};

			if (geId !== '') {
				return [geId];
			}

			return undefined;
		}
	}
}

