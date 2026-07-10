import * as Phaser from 'phaser';
import { type DeployArgs, type VentArgs, type RecallArgs, type SabotageArgs, EventBus } from '../classes/EventBus';
import { Weapon } from '../classes';
import { FAIL, towers } from '../constants';
import { Game } from '../game/scenes/Game';

type Weapons = 'turret' | 'sword' | 'flame' | 'sniper';
type WeaponMap = Record<Weapons, Weapon>;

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

			if (weapon.isSabotaged === true) {
				throw new Error(`Sabotaged weapon ${key.toUpperCase()} can't be recalled`);
			}

			weapon.changeState('docked');
		});

		EventBus.on('sabotage', (input: SabotageArgs) => {
			const { key } = input;

			key.forEach((key) => {
				const weapon = this.weapons[key];
				const sprite: Phaser.GameObjects.Sprite = weapon.sprite.getAt(1);

				weapon.isSabotaged = true;
				sprite.setTint(FAIL);
			});
		});

		EventBus.on('clear-sabotage', () => {
			Object.values(this.weapons).forEach((weapon) => {
				const sprite: Phaser.GameObjects.Sprite = weapon.sprite.getAt(1);

				weapon.isSabotaged = false;
				sprite.clearTint();
			});
		});
	}

	create (weapons: WeaponMap)
	{
		this.weapons = weapons;
	}

	getWeapon (key: Weapons)
	{
		return this.weapons[key];
	}
}

