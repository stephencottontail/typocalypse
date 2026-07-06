import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, Weapon } from './Weapon';
import { PRIMARY_AMMO, tickRate } from '../constants';

class IdleState extends WeaponState<'idle'>
{
	enter () {
		this.allowedStates = ['firing', 'reloading'];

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
	enter (target: string[])
	{
		this.allowedStates = ['idle'];

		EventBus.emit('damage', { key: 'primary', geId: target });

		this.weapon.changeState('idle');
	}
	exit () {}
}

class ReloadingState extends WeaponState<'reloading'>
{
	enter () {
		this.allowedStates = ['idle'];

		EventBus.emit('update-battery', 8);
		EventBus.emit('update-weapon-status', {
			weapon: 'primary',
			newStatus: 'RLD'
		});
	}
	update (time: number)
	{
		if (time >= this.weapon.nextTickTime) {
			EventBus.emit('update-ammo-display', {
				weapon: 'primary',
				newAmmoTotal: PRIMARY_AMMO
			});
			EventBus.emit('reload-primary-complete');
			this.weapon.changeState('idle');

			this.weapon.nextTickTime += this.weapon.tickRate;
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
			idle: new IdleState(this, 'idle'),
			firing: new FiringState(this, 'firing'),
			reloading: new ReloadingState(this, 'reloading')
		}
		this.changeState('idle');

		this.tickRate = tickRate * 2;

		EventBus.on('shot-primary', () => {
			const target = this.acquireTarget();

			if (target !== undefined) {
				this.changeState('firing', target);
			}
		});
		EventBus.on('reload-primary', () => {
			this.changeState('reloading');
		});

		this.acquireTarget = (): string[] | undefined => {
			const enemies = this.scene.enemyManager.getRegistry();
			let enemy;

			for (enemy of enemies); // empty loop body loops to the end

			if (enemy !== undefined && enemy[1].id !== undefined) {
				return [enemy[1].id];
			}

			return undefined;
		}
	}
}

