import { Game } from '../game/scenes/Game';
import { type DeployArgs, EventBus } from './EventBus';
import { Weapon } from './Weapon';
import { DockedState, DeployedState, IdleState, FiringState, ReloadingState, CooldownState } from './WeaponStates';
import { TURRET, towers, tickRate } from '../constants';

export class Turret extends Weapon
{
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
		this.sprite = scene.add.container(0, 0, [targetingRange, sprite]).setActive(false).setVisible(false);

		this.batteryUsage = {
			deploy: 6,
			reload: 6,
			ventPerTick: 9
		};

		this.key = 'turret';
		this.tickRate = tickRate * 2;

		this.heat = 0;
		this.heatRate = 5;
		this.cooldownRate = 18;
		this.heatDisplayWarning = false;
		this.heatDisplayCritical = false;

		this.ammo = TURRET;
		this.maxAmmo = TURRET;
		this.range = [
			[+1, -1], [0, -1], [-1, -1], [-2, -1],
			[+1, 0], [0, 0], [-1, 0], [-2, 0],
			[+1, +1], [0, +1], [-1, +1], [-2, +1]
		];
		this.affectedTiles = new Set();

		EventBus.on('deploy-turret', (input: DeployArgs) => {
			this.changeState('deployed', scene, towers[input.location], this.sprite);
		});
		EventBus.on('vent-turret', () => {
			this.changeState('cooldown');
		});
		EventBus.on('recall-turret', () => {
			this.changeState('docked');
		});
	}
}

