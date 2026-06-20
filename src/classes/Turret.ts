import * as Phaser from 'phaser';
import { type Position } from 'grid-engine';
import { type DeployArgs } from '../classes/EventBus';
import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, DockedState, Weapon } from './Weapon';
import { TURRET } from '../constants/ammo';
import { towers } from '../constants/positions';
import { tickRate } from '../constants/tickRate';

class DeployedState extends WeaponState<'deployed'>
{
	enter (scene: Game, location: Phaser.Types.Math.Vector2Like, sprite: Phaser.GameObjects.Container) {
		scene.gridEngine.addCharacter({
			id: 'turret',
			labels: ['weapon'],
			container: sprite,
			startPosition: location,
			offsetX: -16,
			offsetY: -8
		});

		EventBus.emit('log', {
			content: [['Turret ready']]
		});
		this.weapon.changeState('idle');
	}
	exit () {}
}

class IdleState extends WeaponState<'idle'>
{
	enter () 
	{
		EventBus.emit('update-weapon-status', { weapon: 'turret', newStatus: 'OUT' });
	}
	update (_time: number, delta: number) {
		let geId = '';
		const position: Position = this.weapon.scene.gridEngine.getPosition('turret');
		const range: number[][] = [
			[+1, -1], [0, -1], [-1, -1], [-2, -1],
			[+1, 0], [0, 0], [-1, 0], [-2, 0],
			[+1, +1], [0, +1], [-1, +1], [-2, +1]
		];

		this.weapon.tickAccumulator += delta;

		while (this.weapon.tickAccumulator >= this.weapon.tickRate) {
			this.weapon.tickAccumulator -= this.weapon.tickRate;

			this.weapon.heat += this.weapon.heatRate;
			EventBus.emit('update-heat-display', { 
				weapon: 'turret', 
				heat: Math.floor((this.weapon.heat / this.weapon.MAX_HEAT) * this.weapon.HEAT_DISPLAY_SEGMENTS)
			});

			if (this.weapon.heat >= this.weapon.MAX_HEAT) {
				this.weapon.changeState('cooldown');
			}

			for (let i = 0; i < range.length; i++) {
				const tile = { x: position.x + range[i][0], y: position.y + range[i][1] };
				const characters = this.weapon.scene.gridEngine.getCharactersAt(tile);

				if (characters.length !== 0 && characters[0].startsWith('e_')) {
					geId = characters[0];
					break;
				}
			}

			if (geId) {
				this.weapon.changeState('firing', geId);
			}
		}
	}
	exit () {}
}

class FiringState extends WeaponState<'firing'>
{
	enter (target: string | null)
	{
		this.weapon.ammo--;
		EventBus.emit('update-ammo-display', { weapon: 'turret', newAmmoTotal: this.weapon.ammo });

		if (this.weapon.ammo === 0) {
			this.weapon.changeState('reloading');
		}

		EventBus.emit('damage-turret', target);
		this.weapon.changeState('idle');
	}
	exit () {}
}

class ReloadingState extends WeaponState<'reloading'>
{
	enter () {
		EventBus.emit('update-weapon-status', {
			weapon: 'turret',
			newStatus: 'RLD'
		});
	}
	update (_time: number, delta: number)
	{
		this.weapon.tickAccumulator += delta;

		while (this.weapon.tickAccumulator >= this.weapon.tickRate) {
			this.weapon.tickAccumulator -= this.weapon.tickRate;

			EventBus.emit('update-ammo-display', {
				weapon: 'turret',
				newAmmoTotal: TURRET
			});
			this.weapon.changeState('idle');
			this.weapon.ammo = TURRET;
		}
	}
	exit () {}
}

class CooldownState extends WeaponState<'cooldown'>
{
	enter ()
	{
		EventBus.emit('update-weapon-status', {
			weapon: 'turret',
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
				weapon: 'turret', 
				heat: Math.floor((this.weapon.heat / this.weapon.MAX_HEAT) * this.weapon.HEAT_DISPLAY_SEGMENTS)
			});

			if (this.weapon.heat === 0) {
				this.weapon.changeState('idle');
			}
		}
	}
	exit () {}
}

class Turret extends Weapon
{
	sprite: Phaser.GameObjects.Container;

	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		this.states = {
			docked: new DockedState(this),
			deployed: new DeployedState(this),
			idle: new IdleState(this),
			firing: new FiringState(this),
			reloading: new ReloadingState(this),
			cooldown: new CooldownState(this)
		}
		this.changeState('docked');

		const sprite = scene.add.sprite(16, 8, 'sprites', frame).setOrigin(0);
		const targetingRange = scene.add.rectangle(0, 0, 32, 24, color, 0.55).setOrigin(0);
		this.sprite = scene.add.container(0, 0, [targetingRange, sprite]);

		this.tickRate = tickRate * 2;
		this.heat = 0;
		this.heatRate = 5;
		this.cooldownRate = 18;
		this.ammo = TURRET;

		EventBus.on('deploy-turret', (input: DeployArgs) => {
			this.changeState('deployed', scene, towers[input.location], this.sprite);
		});
	}
}

export default Turret;

