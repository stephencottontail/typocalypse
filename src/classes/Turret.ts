import * as Phaser from 'phaser';
import { type Position } from 'grid-engine';
import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, DockedState, Weapon } from './Weapon';
import { TURRET } from '../constants/ammo';
import { towers } from '../constants/positions';
import { tickRate } from '../constants/tickRate';
import { type DeployArgs } from '../plugins/TypingManager';

class DeployedState extends WeaponState<'deployed'>
{
	enter (scene: Game, location: Phaser.Types.Math.Vector2Like, sprite: Phaser.GameObjects.Container) {
		scene.gridEngine.addCharacter({
			id: 'turret',
			labels: ['weapon'],
			container: sprite,
			startPosition: location,
			offsetX: -16,
			offsetY: -8
		});
	}
	update (_time: number, delta: number) {
		let geId = '';
		const position: Position = this.weapon.scene.gridEngine.getPosition('turret');
		const range: number[][] = [
			[-2, -1], [-1, -1], [0, -1], [+1, -1],
			[-2, 0], [-1, 0], [0, 0], [+1, 0],
			[-2, +1], [-1, +1], [0, +1], [+1, +1]
		];

		this.weapon.tickAccumulator += delta;

		while (this.weapon.tickAccumulator >= this.weapon.tickRate) {
			this.weapon.tickAccumulator -= this.weapon.tickRate;

			// TODO: check for empty
			this.weapon.ammo--;
			EventBus.emit('weapon-shot', { weapon: 'turret', newAmmoTotal: this.weapon.ammo });

			// TODO: add heat
			
			// check for target
			for (let i = 0; i < range.length; i++) {
				const tile = { x: position.x + range[i][0], y: position.y + range[i][1] };
				const characters = this.weapon.scene.gridEngine.getCharactersAt(tile);

				if (characters.length !== 0 && characters[0].startsWith('e_')) {
					geId = characters[0];
					break;
				}
			}

			if (geId) {
				EventBus.emit('weapon-damage', { weapon: 'turret', target: geId });
			}
		}
	}
	exit () { console.log('returning to dock') }
}

class Turret extends Weapon
{
	sprite: Phaser.GameObjects.Container;

	constructor (scene: Game, color: number, frame: number)
	{
		super(scene, color, frame);

		this.states = {
			docked: new DockedState(this),
			deployed: new DeployedState(this)
		}
		this.changeState('docked', scene);

		const sprite = scene.add.sprite(16, 8, 'sprites', frame).setOrigin(0);
		const targetingRange = scene.add.rectangle(0, 0, 32, 24, color, 0.55).setOrigin(0);
		this.sprite = scene.add.container(0, 0, [targetingRange, sprite]);

		this.tickRate = tickRate * 2;
		this.ammo = TURRET;

		EventBus.on('deploy-turret', (input: DeployArgs) => {
			this.changeState('deployed', scene, towers[input.location], this.sprite);
		});
	}
}

export default Turret;

