import { Game } from '../game/scenes/Game';
import { HEALTH } from '../constants/health';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';
import { type EnemyRecord } from '../plugins/EnemyManager';

class IdleState extends WeaponState<'idle'>
{
	enter () { console.log('entering idle...') }
	exit () {}
}

class FiringState extends WeaponState<'firing'>
{
	// TODO: use events instead
	enter (scene: Game, target: EnemyRecord | null)
	{
		const { enemyManager } = scene;
		const registry = enemyManager.getRegistry();

		if (target !== null) {
			const newHealth = target.health -= 1;

			if (newHealth <= 0) {
				enemyManager.remove(target.id);
			} else {
				registry.set(target.id, {
					...target,
					health: newHealth
				});

				enemyManager.setRegistry(registry);
				scene.cameras.main.shake(115, 0.015);
				target.sprite.setTint(HEALTH[newHealth]);
			}
		}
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

		EventBus.on('primary-shot', () => {
			const target = this.acquireTarget();
			this.changeState('firing', scene, target);
			this.changeState('idle');
		});
	}

	acquireTarget (): EnemyRecord | null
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
			return enemy.value;
		}

		return null;
	}
}

export default Primary;

