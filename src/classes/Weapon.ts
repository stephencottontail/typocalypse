import * as Phaser from 'phaser';
import { Game } from '../game/scenes/Game';

export type BatteryUsage = {
	deploy: number;
	reload: number;
	ventPerTick: number;
}

export type WeaponStateArgs = {
	docked: [];
	idle?: [];
	deployed?: [scene: Game, location: Phaser.Types.Math.Vector2Like, sprite: Phaser.GameObjects.Container];
	firing?: [target: string | null];
	reloading?: [];
	cooldown?: [];
}

type StateKey = keyof WeaponStateArgs;

export abstract class WeaponState<K extends StateKey>
{
	protected weapon: Weapon;

	constructor(weapon: Weapon)
	{
		this.weapon = weapon;
	}

	abstract enter(...args: Extract<WeaponStateArgs[K], unknown[]>): void;
	update?(time: number, delta: number): void; 
	abstract exit(): void;
}

export class DockedState extends WeaponState<'docked'>
{
	enter (): void {}
	exit (): void { console.log('exiting docked') }
}

export class Weapon
{
	public states: Partial<{ [K in StateKey]: WeaponState<K> }>;
	private currentState: WeaponState<StateKey>;
	tickAccumulator: number;
	tickRate: number;
	deployTime: number;
	nextTickTime: number;
	heat: number;
	heatRate: number;
	MAX_HEAT: number;
	HEAT_DISPLAY_SEGMENTS: number;
	heatDisplayWarning: boolean;
	heatDisplayCritical: boolean;
	cooldownRate: number;
	ammo: number;
	maxAmmo: number;
	range: number[][];
	affectedTiles: Set<string>;
	batteryUsage: BatteryUsage;
	key: string;
	scene: Game;
	color: number;
	frame: number;

	constructor (scene: Game, color = 0xffffff, frame = 1)
	{
		this.scene = scene;
		this.color = color;
		this.frame = frame;

		this.states = {
			docked: new DockedState(this)
		}

		if (this.states.docked) {
			this.currentState = this.states.docked;
			this.changeState('docked');
		}

		this.MAX_HEAT = 100;
		this.HEAT_DISPLAY_SEGMENTS = 7;

		this.tickAccumulator = 0;
		scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
	}

	public changeState<K extends StateKey> (name: K, ...args: Extract<WeaponStateArgs[K], any[]>): void
	{
		const nextState = this.states[name];
		
		if (!nextState) {
			throw new Error(`Unknown state: ${String(name)}`);
		}

		this.currentState.exit();
		this.currentState = nextState;

		(this.currentState.enter as any)(...args);
	}

	public update(time: number, delta: number)
	{
		if (this.currentState.update) {
			this.currentState.update(time, delta);
		}
	}
}

