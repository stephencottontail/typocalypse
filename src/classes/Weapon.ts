import { Game } from '../game/scenes/Game';

export interface State<Enter extends unknown[], Exit extends unknown[] = []> {
	enter(...args: Enter): void;
	exit?(...args: Exit): void;
}

export type DockedStateMap = {
	docked: [[], []];
}

export type StateConstructor<Enter extends unknown[], Exit extends unknown[]> = new () => State<Enter, Exit>;

export class Weapon<TStates extends Record<string, [unknown[], unknown[]]>>
{
	private states: Map<keyof TStates, State<unknown[], unknown[]>>;
	private currentState?: State<unknown[], unknown[]>;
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

	addState<K extends keyof TStates> (name: K, StateClass: StateConstructor<TStates[K][0], TStates[K][1]>): void 
	{
		this.states.set(name, new StateClass());
	}

	changeState<K extends keyof TStates> (name: K, enter: TStates[K][0], exit: TStates[K][1]): void
	{
		const state = this.states.get(name);

		if (!state) {
			throw new Error(`Unknown state: ${String(name)}`);
		}

		this.currentState?.exit?.(...exit);
		state.enter?.(...enter);

		this.currentState = state;
	}
}

export class DockedState implements State<unknown[], []>
{
	enter (args?: unknown) { console.log('entering idle', args) }
	exit () { console.log('leaving idle') }
}

