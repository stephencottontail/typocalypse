import * as Phaser from 'phaser';
import { type EnemyData } from '../data/enemyData';

type WeaponStatusArgs = {
	weapon: string;
	newStatus: string;
}

export type SpawnArgs = {
	wave: Array<EnemyData>;
	position: number;
}

export type WeaponDamageArgs = {
	key: string;
	geId: string[];
	damage?: number;
}

export type WeaponAmmoArgs = {
	weapon: string;
	newAmmoTotal: number | undefined;
}

export type WeaponHeatArgs = {
	weapon: string;
	heat: number;
}

// TODO: replace with special type
export type DeployArgs = {
	key: 'turret' | 'sword' | 'flame' | 'sniper';
	location: string;
}

export type RecallArgs = {
	key: 'turret' | 'sword' | 'flame' | 'sniper';
}

export type VentArgs = {
	key: 'turret' | 'sword' | 'flame' | 'sniper';
}

export type WeaponArray = {
	key: Array<'turret' | 'sword' | 'flame' | 'sniper'>;
}

export type SabotageDisplayArgs = {
	word: string;
}

interface EventMap {
	'log': (args: Record<'content', string[][]>) => void;
	'spawn': (args: SpawnArgs) => void;
	'update-battery': (args: number) => void;
	'update-weapon-status': (args: WeaponStatusArgs) => void;
	'update-ammo-display': (args: WeaponAmmoArgs) => void;
	'update-heat-display': (args: WeaponHeatArgs) => void;
	'update-sabotage-display': (args: SabotageDisplayArgs) => void;
	'deploy': (args: DeployArgs) => void;
	'recall': (args: RecallArgs) => void;
	'vent': (args: VentArgs) => void;
	'sabotage': (args: WeaponArray) => void;
	'clear-sabotage': () => void;
	'damage': (args: WeaponDamageArgs) => void;
	'load-primary': (args: Record<string, string[]>) => void;
	'reload-primary': () => void;
	'reload-primary-complete': () => void;
	'shot-primary': () => void;
}

class CustomEventEmitter extends Phaser.Events.EventEmitter
{
	constructor ()
	{
		super();
	}

	on<K extends keyof EventMap>(
		event: K, 
		fn: EventMap[K], 
		context?: any
	): this;
	on(event: string | symbol, fn: Function, context?: any): this;
	on(event: string | symbol, fn: Function, context?: any) {
		return super.on(event, fn, context);
	}

	emit<K extends keyof EventMap>(
		event: K,
		...args: Parameters<EventMap[K]>
	): boolean;
	emit(event: string | symbol, ...args: any[]): boolean;
	emit(event: string | symbol, ...args: any[]) {
		return super.emit(event, ...args);
	}
}

export const EventBus = new CustomEventEmitter();

