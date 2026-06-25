import { Game } from '../game/scenes/Game';
import { Weapon } from './Weapon';
import { DockedState, DeployedState, IdleState, FiringState, ReloadingState, CooldownState } from './WeaponStates';
import { TILE_W, TILE_H, SNIPER_AMMO, tickRate } from '../constants';

export class Sniper extends Weapon
{
	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		const sprite = scene.add.sprite(TILE_W * 6, 0, 'sprites', frame).setOrigin(0);
		const targetingRange = scene.add.rectangle(0, 0, TILE_W * 6, TILE_H, color, 0.55).setOrigin(0);
		this.sprite = scene.add.container(0, 0, [targetingRange, sprite]).setActive(false).setVisible(false);

		this.key = 'sniper';
		this.tickRate = tickRate * 3;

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
			docked: new DockedState(this),
			deployed: new DeployedState(this),
			idle: new IdleState(this),
			firing: new FiringState(this),
			reloading: new ReloadingState(this),
			cooldown: new CooldownState(this)
		}
		this.changeState('docked');
	}

	// TODO: this currently checks for first target
	// change to check for last target
	acquireTarget (): string[] | undefined
	{
		let geId = '';
		const registryValues = this.scene.enemyManager.getRegistry().values();
		let step = registryValues.next();

		while (!step.done) {
			const position = this.scene.mapSequence[step.value.progress];

			if (this.affectedTiles.has(`${position.x},${position.y}`)) {
				geId = step.value.id;
				break;
			}

			step = registryValues.next();
		}

		if (geId) {
			return [geId];
		}

		return undefined;
	}
}

