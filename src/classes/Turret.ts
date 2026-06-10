import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { type IdleStateMap, IdleState, Weapon } from './Weapon';

type TurretStateMap = IdleStateMap & {
	firing: [ammo: number, args?: unknown];
}

class Turret extends Weapon<TurretStateMap> 
{
	constructor (scene: Game)
	{
		super(scene);

		this.addState('idle', IdleState);
		this.changeState('idle');

		EventBus.on('word', () => {
			console.log('turret saw event');
		});
	}
}

export default Turret;

