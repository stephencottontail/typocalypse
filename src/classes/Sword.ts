import { Game } from '../game/scenes/Game';
import { WeaponState, Weapon } from './Weapon';
import { DockedState, DeployedState, IdleState, FiringState, ReloadingState, CooldownState } from './WeaponStates';
import { FAIL, TILE_W, TILE_H, SWORD_AMMO, tickRate } from '../constants';
import { encodePositionToInteger } from '../utils';

class SabotagedState extends WeaponState<'sabotaged'>
{
	enter ()
	{
		this.allowedStates = ['idle'];

		const range: Phaser.GameObjects.Graphics = this.weapon.sprite.getAt(0);
		const sprite: Phaser.GameObjects.Sprite = this.weapon.sprite.getAt(1);

		range.setVisible(true);
		sprite.setTint(FAIL);
	}
	// TODO: don't forget to add the time check like other states
	// or there will be a lot of ticks all at the same time until
	// time "catches up"
	update () {}
	exit () {
		const range: Phaser.GameObjects.Graphics = this.weapon.sprite.getAt(0);
		const sprite: Phaser.GameObjects.Sprite = this.weapon.sprite.getAt(1);

		range.setVisible(true);
		sprite.clearTint();
	}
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

		this.key = 'sword';
		this.tickRate = tickRate * 2;

		this.heat = 0;
		this.heatRate = 18;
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
			sabotaged: new SabotagedState(this, 'sabotaged')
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

