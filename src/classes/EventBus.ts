import * as Phaser from 'phaser';

type WeaponStatusArgs = {
	weapon: string;
	newStatus: string;
}

export type WeaponAmmoArgs = {
	weapon: string;
	newAmmoTotal: number | undefined;
}

export type WeaponHeatArgs = {
	weapon: string;
	heat: number;
}

export type DeployArgs = {
	weapon: string;
	location: string;
}

interface EventMap {
	'log': (args: Record<'content', string[][]>) => void;
	'update-battery': (args: number) => void;
	'update-weapon-status': (args: WeaponStatusArgs) => void;
	'update-ammo-display': (args: WeaponAmmoArgs) => void;
	'update-heat-display': (args: WeaponHeatArgs) => void;
	'deploy': (args: DeployArgs) => void;
	'deploy-turret': (args: DeployArgs) => void;
	'damage-turret': (args: string) => void;
	'vent-turret': () => void;
	'recall-turret': () => void;
	'deploy-sword': (args: DeployArgs) => void;
	'damage-sword': (args: string) => void;
	'vent-sword': () => void;
	'recall-sword': () => void;
	'load-primary': (args: Record<string, string[]>) => void;
	'reload-primary': () => void;
	'reload-primary-complete': () => void;
	'shot-primary': () => void;
	'damage-primary': (args: string) => void;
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

