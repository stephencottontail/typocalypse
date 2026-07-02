import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';
import { DockedState, DeployedState, FiringState, ReloadingState, CooldownState } from './WeaponStates';
import { TILE_W, TILE_H, SNIPER_AMMO, tickRate } from '../constants';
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

			this.weapon.nextTickTime += this.weapon.tickRate * tickRate;

			// NOTE: this adds a tick for firing, not the
			// other tick-dependent states, which may not
			// be appropriate
			if (this.weapon.isSabotaged) {
				this.weapon.nextTickTime += tickRate;
			}
		}
	}
	exit () {}
}

export class Sniper extends Weapon
{
	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		const sprite = scene.add.sprite(TILE_W * 5, 0, 'sprites', frame).setOrigin(0);
		const targetingRange = scene.add.rectangle(0, 0, TILE_W * 6, TILE_H, color, 0.55).setOrigin(0);
		this.sprite = scene.add.container(0, 0, [targetingRange, sprite]).setActive(false).setVisible(false);
		scene.weaponLayer.add(this.sprite);

		this.isSabotaged = false;
		this.key = 'sniper';
		this.tickRate = 3;

		this.heat = 0;
		this.heatRate = 9;
		this.cooldownRate = 9;
		this.heatDisplayWarning = false;
		this.heatDisplayCritical = false;

		this.batteryUsage = {
			deploy: 10,
			reload: 12,
			ventPerTick: 12
		};

		this.ammo = SNIPER_AMMO;
		this.maxAmmo = SNIPER_AMMO;
		this.range = [
			[-5, 0], [-4, 0], [-3, 0], [-2, 0], [-1, 0], [0, 0]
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
				return geIds.slice(0, 1);
			}

			return undefined;
		}
	}
}

