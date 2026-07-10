import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';
import { DockedState, DeployedState, IdleState, ReloadingState, CooldownState } from './WeaponStates';
import { TILE_W, TILE_H, SWORD_AMMO } from '../constants';
import { encodePositionToInteger } from '../utils';

class FiringState extends WeaponState<'firing'>
{
	enter (target: string[])
	{
		this.allowedStates = ['idle', 'reloading'];

		this.weapon.ammo--;
		EventBus.emit('update-ammo-display', { weapon: this.weapon.key, newAmmoTotal: this.weapon.ammo });

		if (this.weapon.ammo === 0) {
			this.weapon.changeState('reloading');
		}

		EventBus.emit('damage', {
			key: this.weapon.key,
			geId: target,
			damage: this.weapon.isSabotaged ? 0.5 : 1
	   	});
		this.weapon.changeState('idle');
	}
	exit () {}
}

export class Sword extends Weapon
{
	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		const sprite = scene.add.sprite(TILE_W, TILE_H, 'sprites', frame).setOrigin(0);
		const targetingRange = scene.add.rectangle(0, 0, TILE_W * 3, TILE_H * 3, color, 0.55).setOrigin(0);
		this.sprite = scene.add.container(0, 0, [targetingRange, sprite]).setActive(false).setVisible(false);
		scene.weaponLayer.add(this.sprite);

		this.isSabotaged = false;
		this.key = 'sword';
		this.tickRate = 2;

		this.heat = 0;
		this.heatRate = 9;
		this.cooldownRate = 11;
		this.heatDisplayWarning = false;
		this.heatDisplayCritical = false;

		this.batteryUsage = {
			deploy: 9,
			reload: 9,
			ventPerTick: 8
		};

		this.ammo = SWORD_AMMO;
		this.maxAmmo = SWORD_AMMO;
		this.range = [
			[-1, -1], [0, -1], [+1, -1],
			[-1, +0], [0, 0], [+1, 0],
			[-1, +1], [0, +1], [+1, +1],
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

