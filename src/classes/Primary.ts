import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';
import { PRIMARY } from '../constants/ammo';
import { tickRate } from '../constants/tickRate';

class IdleState extends WeaponState<'idle'>
{
	enter () {
		EventBus.emit('update-weapon-status', {
			weapon: 'primary',
			newStatus: 'FRONT'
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
		EventBus.emit('update-weapon-status', {
			weapon: 'primary',
			newStatus: 'RLD'
		});
	}
	update (_time: number, delta: number)
	{
		this.weapon.tickAccumulator += delta;

		while (this.weapon.tickAccumulator >= this.weapon.tickRate) {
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

class Primary extends Weapon
{
	constructor(scene: Game)
	{
		super(scene);

		this.states = {
			idle: new IdleState(this),
			firing: new FiringState(this),
			reloading: new ReloadingState(this)
		}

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

