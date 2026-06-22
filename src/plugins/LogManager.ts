import * as Phaser from 'phaser';
import { EventBus } from '../classes/EventBus';
import { TILE_W, TILE_H } from '../constants';
import { Game } from '../game/scenes/Game';
import { formatLogDisplay } from '../utils';

export class LogManager extends Phaser.Plugins.ScenePlugin
{
	MAX_LOG_LENGTH: number;
	logText: string[];
	logDisplay: Phaser.GameObjects.BitmapText;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene as Game;
		this.MAX_LOG_LENGTH = 8;
		this.logText = [];
	}

	boot ()
	{
		const scene = this.scene as Game;

		EventBus.on('log', (input: Record<string, string[][]>) => {
			const { content } = input;
			const elapsedTime = Math.max(0, scene.time.now - scene.time.startTime);
			const prefixedContent = content
				.filter(content => content[0].length !== 0)
				.map(content => formatLogDisplay(elapsedTime, content[0]));

			this.logText.push(...prefixedContent);
			this.logText = this.logText.slice(-this.MAX_LOG_LENGTH);
			this.logDisplay.setText(this.logText.join('\n'));

//			this.tweens.add({
//				targets: textObject,
//				x: -overflowWidth,
//				duration: 10000,
//				repeat: -1
//			});
		});
	}

	create ()
	{
		const scene = this.scene as Game;
		const group = scene.add.group({
			classType: Phaser.GameObjects.BitmapText
		});

		this.logDisplay = scene.add.bitmapText((TILE_W * 16) + 2, TILE_H * 3, 'five').setTintMode(Phaser.TintModes.FILL);

		group.add(this.logDisplay);
		group.setTint(0xffffff).setDepth(1000);
	}
}

