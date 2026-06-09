import { type IdleStateMap, IdleState, Weapon } from './Weapon';
import { Game } from '../game/scenes/Game';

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
	}
}

export default Turret;

