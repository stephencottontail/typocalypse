import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';
import { PRIMARY } from '../constants/ammo';
import { tickRate } from '../constants/tickRate';

class IdleState extends WeaponState<'idle'>
{
	enter () {
		this.weapon.deployTime = this.weapon.scene.time.now;
		this.weapon.nextTickTime = (Math.floor(this.weapon.deployTime / tickRate) + 2) * tickRate;

		EventBus.emit('update-weapon-status', {
			weapon: 'primary',
			newStatus: 'READY'
		})
	}
	exit () {}
}

class FiringState extends WeaponState<'firing'>
{
	enter (target: string | null)
	{
		EventBus.emit('damage-primary', target);

		this.weapon.changeState('idle');
	}
	exit () {}
}

class ReloadingState extends WeaponState<'reloading'>
{
	enter () {
		EventBus.emit('update-battery', 8);
		EventBus.emit('update-weapon-status', {
			weapon: 'primary',
			newStatus: 'RLD'
		});
	}
	update (time: number)
	{
		if (time >= this.weapon.nextTickTime) {
			this.weapon.tickAccumulator -= this.weapon.tickRate;

			EventBus.emit('update-ammo-display', {
				weapon: 'primary',
				newAmmoTotal: PRIMARY
			});
			EventBus.emit('reload-primary-complete');
			this.weapon.changeState('idle');
		}
	}
	exit () {}
}

export class Primary extends Weapon
{
	constructor (scene: Game)
	{
		super(scene);

		this.states = {
			idle: new IdleState(this),
			firing: new FiringState(this),
			reloading: new ReloadingState(this)
		}
		this.changeState('idle');

		this.tickRate = tickRate * 2;

		EventBus.on('shot-primary', () => {
			const target = this.acquireTarget();

			this.changeState('firing', target);
		});
		EventBus.on('reload-primary', () => {
			this.changeState('reloading');
		});
	}

	acquireTarget (): string | null
	{
		const enemies = this.scene.enemyManager.getRegistry();
		const enemy = enemies.values().next();

		if (enemy !== null && enemy.value !== undefined) {
			return enemy.value.id;
		}

		return null;
	}
}

