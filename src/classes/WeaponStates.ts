import * as Phaser from 'phaser';
import { EventBus } from './EventBus';
import { WeaponState } from './Weapon';
import { Game } from '../game/scenes/Game';

export class DeployedState extends WeaponState<'deployed'>
{
	enter (scene: Game, location: Phaser.Types.Math.Vector2Like, sprite: Phaser.GameObjects.Container)
	{
		scene.gridEngine.addCharacter({
			id: this.weapon.key,
			labels: ['weapon'],
			container: sprite,
			startPosition: location,
			offsetX: -16,
			offsetY: -8
		});

		this.weapon.range.forEach((tile) => {
			this.weapon.affectedTiles.add(`${location.x + tile[0]},${location.y + tile[1]}`);
		});

		EventBus.emit('log', {
			content: [[`${this.weapon.key.toUpperCase()} ready`]]
		});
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
	update (_time: number, delta: number)
	{
		let geId = '';
		const registryValues = this.weapon.scene.enemyManager.getRegistry().values();
		let step = registryValues.next();

		this.weapon.tickAccumulator += delta;

		while (this.weapon.tickAccumulator >= this.weapon.tickRate) {
			this.weapon.tickAccumulator -= this.weapon.tickRate;

			this.weapon.heat += this.weapon.heatRate;
			EventBus.emit('update-heat-display', { 
				weapon: this.weapon.key, 
				heat: Math.floor((this.weapon.heat / this.weapon.MAX_HEAT) * this.weapon.HEAT_DISPLAY_SEGMENTS)
			});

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

		EventBus.emit(`damage-${this.weapon.key}`, target);
		this.weapon.changeState('idle');
	}
	exit () {}
}

export class ReloadingState extends WeaponState<'reloading'>
{
	enter ()
	{
		EventBus.emit('update-weapon-status', {
			weapon: this.weapon.key,
			newStatus: 'RLD'
		});
	}
	update (_time: number, delta: number)
	{
		this.weapon.tickAccumulator += delta;

		while (this.weapon.tickAccumulator >= this.weapon.tickRate) {
			this.weapon.tickAccumulator -= this.weapon.tickRate;

			EventBus.emit('update-ammo-display', {
				weapon: this.weapon.key,
				newAmmoTotal: this.weapon.maxAmmo
			});
			this.weapon.changeState('idle');
			this.weapon.ammo = this.weapon.maxAmmo;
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
	}
	update (_time: number, delta: number)
	{
		this.weapon.tickAccumulator += delta;

		while (this.weapon.tickAccumulator >= this.weapon.tickRate) {
			this.weapon.tickAccumulator -= this.weapon.tickRate;

			this.weapon.heat = Math.max(0, this.weapon.heat - this.weapon.cooldownRate);
			EventBus.emit('update-heat-display', { 
				weapon: this.weapon.key, 
				heat: Math.floor((this.weapon.heat / this.weapon.MAX_HEAT) * this.weapon.HEAT_DISPLAY_SEGMENTS)
			});

			if (this.weapon.heat === 0) {
				this.weapon.changeState('idle');
			}
		}
	}
	exit () {}
}

