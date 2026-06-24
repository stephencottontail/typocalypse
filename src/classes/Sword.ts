import { Game } from '../game/scenes/Game';
import { type DeployArgs, EventBus } from './EventBus';
import { Weapon } from './Weapon';
import { DockedState, DeployedState, IdleState, FiringState, ReloadingState, CooldownState } from './WeaponStates';
import { TILE_W, TILE_H, SWORD_AMMO, towers, tickRate } from '../constants';

export class Sword extends Weapon
{
	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		const sprite = scene.add.sprite(TILE_W, TILE_H, 'sprites', frame).setOrigin(0);
		const targetingRange = scene.add.rectangle(0, 0, TILE_W * 3, TILE_H * 3, color, 0.55).setOrigin(0);
		this.sprite = scene.add.container(0, 0, [targetingRange, sprite]).setActive(false).setVisible(false);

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
			[-1, -1], [0, -1], [-1, +1],
			[-1, +0], [0, 0], [+1, 0],
			[-1, +1], [0, +1], [+1, +1],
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

		EventBus.on('deploy-sword', (input: DeployArgs) => {
			this.changeState('deployed', scene, towers[input.location], this.sprite);
		});
		EventBus.on('vent-sword', () => {
			this.changeState('cooldown');
		});
		EventBus.on('recall-sword', () => {
			this.changeState('docked');
		});
	}
}

