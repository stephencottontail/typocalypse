import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';

class IdleState extends WeaponState<'idle'>
{
	enter () { console.log('entering idle...') }
	exit () {}
}

class FiringState extends WeaponState<'firing'>
{
	enter (target: string | null)
	{
		EventBus.emit('weapon-damage', { weapon: 'primary', target: target });

		this.weapon.changeState('idle');
	}
	exit () {}
}

class Primary extends Weapon
{
	constructor(scene: Game)
	{
		super(scene);

		this.states = {
			idle: new IdleState(this),
			firing: new FiringState(this)
		}

		EventBus.on('weapon-shot', () => {
			const target = this.acquireTarget();

			this.changeState('firing', target);
		});
	}

	acquireTarget (): string | null
	{
		const length = 20;
		const enemies = this.scene.enemyManager.getRegistry();
		const sorted = new Map(
			[...enemies]
				.filter(([_, v]) => v.progress < length)
				.sort((a, b) => b[1].progress - a[1].progress)
		);
		const enemy = sorted.values().next();

		if (enemy !== null && enemy.value !== undefined) {
			return enemy.value.id;
		}

		return null;
	}
}

export default Primary;

