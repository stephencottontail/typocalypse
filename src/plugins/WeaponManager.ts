import * as Phaser from 'phaser';
import { type DeployArgs, type VentArgs, type RecallArgs, EventBus } from '../classes/EventBus';
import { Weapon } from '../classes';
import { towers } from '../constants';
import { Game } from '../game/scenes/Game';

type WeaponMap = Record<'turret' | 'sword' | 'flame' | 'sniper', Weapon>;

export class WeaponManager extends Phaser.Plugins.ScenePlugin
{
	scene: Phaser.Scene;
	weapons: WeaponMap;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
	}

	boot ()
	{
		const scene = this.scene as Game;

		EventBus.on('deploy', (input: DeployArgs) => {
			const { key, location } = input;
			const weapon = this.weapons[key]

			weapon.changeState('deployed', scene, towers[location], weapon.sprite);
		});

		EventBus.on('vent', (input: VentArgs) => {
			const { key } = input;
			const weapon = this.weapons[key];

			if (weapon.heat !== 0) {
				weapon.changeState('cooldown');
			} else {
				EventBus.emit('log', {
					content: [
						[`${key.toUpperCase()} not venting:`],
						['  Heat at 0']
					]
				});
			}
		});

		EventBus.on('recall', (input: RecallArgs) => {
			const { key } = input;
			const weapon = this.weapons[key];

			weapon.changeState('docked');
		});
	}

	create (weapons: WeaponMap)
	{
		this.weapons = weapons;
	}

	getWeapon (key: string)
	{
		return this.weapons[key];
	}
}

