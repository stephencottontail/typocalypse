import { Game } from '../game/scenes/Game';

export interface State<TArgs extends unknown[]> {
	enter?(...args: TArgs): void;
	exit?(...args: TArgs): void;
}

export type DockedStateMap = {
	docked: [args?: unknown];
}

export type StateConstructor<TArgs extends unknown[]> = new () => State<TArgs>;

export class Weapon<TStates extends Record<string, unknown[]>>
{
	private states: Map<keyof TStates, State<any>>;
	private currentState?: State<any>;
	scene: Game;
	color: number;
	frame: number;

	constructor (scene: Game, color: number, frame = 1)
	{
		this.scene = scene;
		this.color = color;
		this.frame = frame;
		this.states = new Map();
	}

	addState<K extends keyof TStates> (name: K, StateClass: StateConstructor<TStates[K]>): void 
	{
		this.states.set(name, new StateClass());
	}

	changeState<K extends keyof TStates> (name: K, ...args: TStates[K]): void
	{
		const state = this.states.get(name);

		if (!state) {
			throw new Error(`Unknown state: ${String(name)}`);
		}

		this.currentState?.exit?.(...args);
		state.enter?.(...args);

		this.currentState = state;
	}
}

export class DockedState implements State<[]>
{
	enter (args?: unknown) { console.log('entering idle', args) }
	exit () { console.log('leaving idle') }
}

