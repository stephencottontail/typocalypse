import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { type IdleStateMap, IdleState, Weapon } from './Weapon';
import { towers } from '../constants/positions';
import { type DeployArgs } from '../plugins/TypingManager';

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

		EventBus.on('deploy-turret', (input: DeployArgs) => {
			const x = towers[input.location].x;
			const y = towers[input.location].y;
			console.log(`turret deploying to ${x}, ${y}`);
		});
	}
}

export default Turret;

