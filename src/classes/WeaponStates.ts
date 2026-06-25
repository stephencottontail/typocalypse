import * as Phaser from 'phaser';
import { EventBus } from './EventBus';
import { WeaponState } from './Weapon';
import { Game } from '../game/scenes/Game';
import { tickRate } from '../constants';

export class DockedState extends WeaponState<'docked'>
{
	enter (): void {
		EventBus.emit('log', {
			content: [
				[`${this.weapon.key.toUpperCase()} docked`]
			]
		});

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
			this.weapon.scene.gridEngine.removeCharacter(this.weapon.key);
			this.weapon.sprite.setActive(false).setVisible(false);
		}
	}
	update (time: number)
	{
		if (time >= this.weapon.nextTickTime) {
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
	exit (): void { console.log('exiting docked') }
}

export class DeployedState extends WeaponState<'deployed'>
{
	enter (scene: Game, location: Phaser.Types.Math.Vector2Like, sprite: Phaser.GameObjects.Container)
	{
		const offsets: Record<string, Record<string, number>> = {
			'turret': { x: -8, y: 0 },
			'sword': { x: -8, y: -8 },
			'flame': { x: -32, y: 0 },
			'sniper': { x: -48, y: 0 }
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

		this.weapon.range.forEach((tile) => {
			this.weapon.affectedTiles.add(`${location.x + tile[0]},${location.y + tile[1]}`);
		});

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
		EventBus.emit('update-weapon-status', {
			weapon: this.weapon.key,
			newStatus: 'OUT'
		});
	}
	update (time: number)
	{
		let geId = '';
		let heatDisplaySegments: number;
		const registryValues = this.weapon.scene.enemyManager.getRegistry().values();
		let step = registryValues.next();

		if (time >= this.weapon.nextTickTime) {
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

			while (!step.done) {
				const position = this.weapon.scene.mapSequence[step.value.progress];

				if (this.weapon.affectedTiles.has(`${position.x},${position.y}`)) {
					geId = step.value.id;
					break;
				}

				step = registryValues.next();
			}

			if (geId) {
				this.weapon.changeState('firing', geId);
			}

			this.weapon.nextTickTime += this.weapon.tickRate;
		}
	}
	exit () {}
}

export class FiringState extends WeaponState<'firing'>
{
	enter (target: string | null)
	{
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
	exit () {
		EventBus.emit('log', {
			content: [
				[`${this.weapon.key.toUpperCase()} VENT complete`]
			]
		});
	}
}

