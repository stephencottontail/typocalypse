import { Game } from '../game/scenes/Game';

export interface State {
	enter(...args: any[]): void;
	exit?(...args: any[]): void;
	update?(...args: any[]): void;
}

type EnterArgs<T extends State> = Parameters<T['enter']>;
type ExitArgs<T extends State> = T['exit'] extends (...args: infer A) => any ? A : [];
type UpdateArgs<T extends State> = T['update'] extends (...args: infer A) => any ? A : [];

type StateCtor = new () => State;

export class DockedState implements State
{
	enter () { console.log('entering idle') }
}

export class Weapon<TStates extends Record<string, StateCtor>>
{
	private states = new Map<keyof TStates, State>;
	private currentState?: State;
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

	addState<K extends keyof TStates> (name: K, StateClass: TStates[K])
	{
		this.states.set(name, new StateClass());
	}

	changeState<K extends keyof TStates> (name: K, enter: EnterArgs<InstanceType<TStates[K]>>, exit: ExitArgs<InstanceType<TStates[K]>>)
	{
		const state = this.states.get(name) as
			| InstanceType<TStates[K]>
			| undefined;

		if (!state) {
			throw new Error(`Unknown state: ${String(name)}`);
		}

		this.currentState?.exit?.(...(exit ?? []));
		state.enter(...enter);
		this.currentState = state;
	}

	update<K extends keyof TStates> (update: UpdateArgs<InstanceType<TStates[K]>>)
	{
		this.currentState?.update?.(...(update ?? []));
	}
}

