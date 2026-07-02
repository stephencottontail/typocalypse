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
	firing?: [target: string[]];
	reloading?: [];
	cooldown?: [];
}

type StateKey = keyof WeaponStateArgs;

export abstract class WeaponState<K extends StateKey>
{
	protected weapon: Weapon;
	name: string;
	allowedStates: StateKey[];

	constructor(weapon: Weapon, name: string)
	{
		this.weapon = weapon;
		this.name = name;
	}

	abstract enter(...args: Extract<WeaponStateArgs[K], unknown[]>): void;
	update?(time: number, delta: number): void; 
	abstract exit(): void;
}

export class Weapon
{
	public states: Partial<{ [K in StateKey]: WeaponState<K> }>;
	private currentState: WeaponState<StateKey>;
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
	location: Phaser.Types.Math.Vector2Like;
	range: number[][];
	affectedTiles: Set<number>;
	batteryUsage: BatteryUsage;
	key: string;
	acquireTarget: () => string[] | undefined;
	scene: Game;
	color: number;
	frame: number;
	sprite: Phaser.GameObjects.Container;
	isSabotaged: boolean;

	constructor (scene: Game, color = 0xffffff, frame = 1)
	{
		this.scene = scene;
		this.color = color;
		this.frame = frame;

		this.currentState;
		this.MAX_HEAT = 100;
		this.HEAT_DISPLAY_SEGMENTS = 7;

		scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
	}

	public changeState<K extends StateKey> (name: K, ...args: Extract<WeaponStateArgs[K], any[]>): void
	{
		const nextState = this.states[name];
		
		if (!nextState) {
			throw new Error(`Unknown state: ${String(name)}`);
		}

		if (this.currentState && !this.currentState.allowedStates.includes(name)) {

			throw new Error(`Unknown state: ${String(name)}`);
		}

		if (this.currentState && this.currentState.exit) {
			this.currentState.exit();
		}
		this.currentState = nextState;

		(this.currentState.enter as any)(...args);
	}

	public update (time: number, delta: number)
	{
		if (this.currentState.update) {
			this.currentState.update(time, delta);
		}
	}

	public getCurrentState ()
	{
		return this.currentState;
	}
}

