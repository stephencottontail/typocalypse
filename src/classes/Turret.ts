import * as Phaser from 'phaser';
import { type Position } from 'grid-engine';
import { Game } from '../game/scenes/Game';
import { EventBus } from './EventBus';
import { WeaponState, DockedState, Weapon } from './Weapon';
import { towers } from '../constants/positions';
import { tickRate } from '../constants/tickRate';
import { type DeployArgs } from '../plugins/TypingManager';
import { type Coordinates } from '../types/Coordinates';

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
		const position: Position = this.weapon.scene.gridEngine.getPosition('turret');
		const range: Record<Coordinates, number> = { x: 4, y: 3 };
		let affectedTiles: Array<Record<Coordinates, number>> = [];
		let enemy: string = '';

		this.weapon.tickAccumulator += delta;

		while (this.weapon.tickAccumulator >= this.weapon.tickRate) {
			this.weapon.tickAccumulator -= this.weapon.tickRate;

			for (let i = 0; i < range.x; i++) {
				affectedTiles.push({ x: position.x - i, y: position.y - 1 });
				affectedTiles.push({ x: position.x - i, y: position.y });
				affectedTiles.push({ x: position.x - i, y: position.y + 1});
			}

			affectedTiles.forEach((tile) => {
				const characters = this.weapon.scene.gridEngine.getCharactersAt(tile);
				if (characters.length !== 0 && characters[0] !== 'turret') {
					enemy = characters[0];
					return;
				}
			});

			if (enemy) {
				EventBus.emit('turret-damage', enemy);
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
		EventBus.on('deploy-turret', (input: DeployArgs) => {
			const x = towers[input.location].x;
			const y = towers[input.location].y;
			console.log(`turret deploying to ${x}, ${y}`);

			this.changeState('deployed', scene, towers[input.location], this.sprite);
		});
	}
}

export default Turret;

