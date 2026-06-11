import * as Phaser from 'phaser';
import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { type State, type DockedStateMap, DockedState, Weapon } from './Weapon';
import { towers } from '../constants/positions';
import { type DeployArgs } from '../plugins/TypingManager';

type TurretStateMap = DockedStateMap & {
	deployed: [[scene: Game, location: Phaser.Types.Math.Vector2Like, sprite: Phaser.GameObjects.Container], [], []];
	firing: [[ammo: number, args?: unknown], [], []];
}

class Turret extends Weapon<TurretStateMap> 
{
	sprite: Phaser.GameObjects.Container;

	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		this.addState('docked', DockedState);
		this.addState('deployed', DeployedState);
		this.changeState('docked', []);

		const sprite = this.scene.add.sprite(16, 8, 'sprites', frame).setOrigin(0);
		const targetingRange = this.scene.add.rectangle(0, 0, 32, 24, this.color, 0.55).setOrigin(0);
		this.sprite = this.scene.add.container(0, 0, [targetingRange, sprite]);

		EventBus.on('deploy-turret', (input: DeployArgs) => {
			const x = towers[input.location].x;
			const y = towers[input.location].y;
			console.log(`turret deploying to ${x}, ${y}`);

			this.changeState('deployed', [this.scene, towers[input.location], this.sprite], []);
		});
	}
}

class DeployedState implements State<[Game, Phaser.Types.Math.Vector2Like, Phaser.GameObjects.Container], []>
{
	enter (scene: Game, location: Phaser.Types.Math.Vector2Like, sprite: Phaser.GameObjects.Container) {
		scene.gridEngine.addCharacter({
			id: 'turret',
			container: sprite,
			startPosition: location,
			offsetX: -16,
			offsetY: -8
		});
	}
	exit () {}
}

export default Turret;

