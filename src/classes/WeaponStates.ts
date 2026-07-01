import * as Phaser from 'phaser';
import { EventBus } from './EventBus';
import { WeaponState } from './Weapon';
import { Game } from '../game/scenes/Game';
import { tickRate } from '../constants';
import { encodeRangeToIntegers } from '../utils';

export class DockedState extends WeaponState<'docked'>
{
	enter ()
	{
		this.allowedStates = ['deployed'];

		EventBus.emit('update-weapon-status', {
			weapon: this.weapon.key,
			newStatus: 'DCK\'D'
		});

		if (this.weapon.ammo !== this.weapon.maxAmmo) {
			EventBus.emit('update-battery', this.weapon.batteryUsage.reload);
		}

		EventBus.emit('update-ammo-display', {
			weapon: this.weapon.key,
			newAmmoTotal: this.weapon.maxAmmo || undefined
		});

		this.weapon.heatDisplayWarning = false;
		this.weapon.heatDisplayCritical = false;
		this.weapon.ammo = this.weapon.maxAmmo;

		if (this.weapon.scene.gridEngine.hasCharacter(this.weapon.key)) {
			// this is probably the ugliest, most error-prone way to fix
			// this but it does fix it so...
			EventBus.emit('log', {
				content: [
					[`${this.weapon.key.toUpperCase()} docked`]
				]
			});

			this.weapon.scene.gridEngine.removeCharacter(this.weapon.key);
			this.weapon.sprite.setActive(false).setVisible(false);
		}
	}
	update (time: number)
	{
		if (time >= this.weapon.nextTickTime) {
			// TODO: issue with sword (and other weapons) not updating heat
			// display while cooling
			// TODO: heat meter has one too many segments
			while (this.weapon.heat !== 0) {
				this.weapon.heat = Math.max(0, this.weapon.heat - this.weapon.cooldownRate);
				EventBus.emit('update-heat-display', { 
					weapon: this.weapon.key, 
					heat: Math.floor((this.weapon.heat / this.weapon.MAX_HEAT) * this.weapon.HEAT_DISPLAY_SEGMENTS)
				});

				EventBus.emit('update-battery', this.weapon.batteryUsage.ventPerTick);
			}

			this.weapon.nextTickTime += this.weapon.tickRate;
		}
	}
	exit () {}
}

export class DeployedState extends WeaponState<'deployed'>
{
	enter (scene: Game, location: Phaser.Types.Math.Vector2Like, sprite: Phaser.GameObjects.Container)
	{
		this.allowedStates = ['idle'];

		const offsets: Record<string, Record<string, number>> = {
			'turret': { x: -8, y: 0 },
			'sword': { x: -8, y: -8 },
			'flame': { x: -32, y: 0 },
			'sniper': { x: -40, y: 0 }
		};

		sprite.setActive(true).setVisible(true);

		scene.gridEngine.addCharacter({
			id: this.weapon.key,
			labels: ['weapon'],
			container: sprite,
			startPosition: location,
			offsetX: offsets[this.weapon.key].x,
			offsetY: offsets[this.weapon.key].y
		});

		this.weapon.deployTime = scene.time.now;
		this.weapon.nextTickTime = (Math.floor(this.weapon.deployTime / tickRate) + 2) * tickRate;
		this.weapon.affectedTiles = encodeRangeToIntegers(this.weapon.range, location);

		EventBus.emit('log', {
			content: [[`${this.weapon.key.toUpperCase()} ready`]]
		});
		EventBus.emit('update-battery', this.weapon.batteryUsage.deploy);
		this.weapon.changeState('idle');
	}
	exit () {}
}

export class IdleState extends WeaponState<'idle'>
{
	enter () 
	{
		this.allowedStates = ['docked', 'firing', 'reloading', 'cooldown', 'sabotaged'];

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

			if (heatDisplaySegments >= 4 && ! this.weapon.heatDisplayWarning) {
				EventBus.emit('log', {
					content: [
						['WARN:'],
						[`  ${this.weapon.key.toUpperCase()} heat up`]
					]
				});

				this.weapon.heatDisplayWarning = true;
			}

			if (heatDisplaySegments >= 6 && ! this.weapon.heatDisplayCritical) {
				EventBus.emit('log', {
					content: [
						['ALERT:'],
						[`  ${this.weapon.key.toUpperCase()} heat critical`],
						[`  VENT ${this.weapon.key.toUpperCase()} soon`]
					]
				});

				this.weapon.heatDisplayCritical = true;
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

export class FiringState extends WeaponState<'firing'>
{
	enter (target: string[])
	{
		this.allowedStates = ['idle', 'reloading', 'sabotaged'];

		this.weapon.ammo--;
		EventBus.emit('update-ammo-display', { weapon: this.weapon.key, newAmmoTotal: this.weapon.ammo });

		if (this.weapon.ammo === 0) {
			this.weapon.changeState('reloading');
		}

		EventBus.emit('damage', { key: this.weapon.key, geId: target });
		this.weapon.changeState('idle');
	}
	exit () {}
}

export class ReloadingState extends WeaponState<'reloading'>
{
	enter ()
	{
		this.allowedStates = ['idle', 'sabotaged'];

		EventBus.emit('update-battery', this.weapon.batteryUsage.reload);
		EventBus.emit('update-weapon-status', {
			weapon: this.weapon.key,
			newStatus: 'RLD'
		});
	}
	update (time: number)
	{
		if (time >= this.weapon.nextTickTime) {
			EventBus.emit('update-ammo-display', {
				weapon: this.weapon.key,
				newAmmoTotal: this.weapon.maxAmmo
			});
			this.weapon.changeState('idle');
			this.weapon.ammo = this.weapon.maxAmmo;

			this.weapon.nextTickTime += this.weapon.tickRate;
		}
	}
	exit () {}
}

export class CooldownState extends WeaponState<'cooldown'>
{
	enter ()
	{
		this.allowedStates = ['idle', 'sabotaged'];

		EventBus.emit('update-weapon-status', {
			weapon: this.weapon.key,
			newStatus: 'COOL'
		});
		EventBus.emit('log', {
			content: [
				[`Venting ${this.weapon.key.toUpperCase()}...`]
			]
		});

		this.weapon.heatDisplayWarning = false;
		this.weapon.heatDisplayCritical = false;
	}
	update (time: number)
	{
		if (time >= this.weapon.nextTickTime) {
			this.weapon.heat = Math.max(0, this.weapon.heat - this.weapon.cooldownRate);
			EventBus.emit('update-heat-display', { 
				weapon: this.weapon.key, 
				heat: Math.floor((this.weapon.heat / this.weapon.MAX_HEAT) * this.weapon.HEAT_DISPLAY_SEGMENTS)
			});

			EventBus.emit('update-battery', this.weapon.batteryUsage.ventPerTick);
			if (this.weapon.heat === 0) {
				this.weapon.changeState('idle');
			}

			this.weapon.nextTickTime += this.weapon.tickRate;
		}
	}
	exit ()
	{
		EventBus.emit('log', {
			content: [
				[`${this.weapon.key.toUpperCase()} VENT complete`]
			]
		});
	}
}

