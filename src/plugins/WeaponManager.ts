import * as Phaser from 'phaser';
import { type DeployArgs, EventBus } from '../classes/EventBus';
import { Game } from '../game/scenes/Game';

export class WeaponManager extends Phaser.Plugins.ScenePlugin
{
	scene: Phaser.Scene;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
	}

	boot ()
	{
		EventBus.on('deploy', (input: DeployArgs) => {
			const { weapon, location } = input;

			console.log(weapon, location);
			console.log(typeof weapon)
			console.log(typeof location);
		});
	}

	create ()
	{
	}
}

