import * as Phaser from 'phaser';
import { EventBus } from '../classes/EventBus';
import { TILE_W, TILE_H } from '../constants';
import { Game } from '../game/scenes/Game';
import { formatLogDisplay, tileToWorldXY } from '../utils';

export class LogManager extends Phaser.Plugins.ScenePlugin
{
	container: Phaser.GameObjects.Container;
	MAX_LOG_LENGTH: number;
	MAX_ENTRY_LENGTH: number;
	logs: Array<Phaser.GameObjects.BitmapText>;
	logText: string[];

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene as Game;
		this.MAX_LOG_LENGTH = 4;
		this.MAX_ENTRY_LENGTH = 33;
		this.logText = [];
		this.logs = [];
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
			this.logText.forEach((content, i) => {
				if (i !== this.MAX_LOG_LENGTH - 1 && content.length > this.MAX_ENTRY_LENGTH) {
					//this.logs[i].setText(`${content.slice(0, this.MAX_ENTRY_LENGTH)}...`);
				} else {
					//this.logs[i].setText(content);
				}
			});

			const overflow = this.logs[this.MAX_LOG_LENGTH - 1].width - ((TILE_W * 23) - 2);
			const tweens = scene.tweens.getTweensOf(this.logs[this.MAX_LOG_LENGTH - 1]);

			if (overflow > 0) {
				scene.tweens.add({
					targets: this.logs[this.MAX_LOG_LENGTH - 1],
					x: -overflow + 3, // see other note re: clip mask
					repeat: -1,
					delay: 1200,
					hold: 900,
					repeatDelay: 1200,
					duration: (overflow / 40) * 1000,
					ease: 'Linear',
				});
			} else {
				this.logs[this.MAX_LOG_LENGTH - 1].x = 0;

				if (tweens.length !== 0) {
					tweens.forEach((tween) => {
						scene.tweens.remove(tween);
					});
				}
			}
		});
	}

	create ()
	{
		const scene = this.scene as Game;
		const coords = tileToWorldXY( { x: 1, y: 1 } );
		const mask = scene.add.graphics();

		this.container = scene.add.container(coords.x, coords.y - 1).setDepth(1000);
		if (mask !== undefined) {
			mask.fillStyle(0xffffff);
			// the font width doesn't exactly line up with the sprite
			// width so we need to make the clipping mask a couple
			// of pixels smaller to get the last character(s)
			mask.fillRect(coords.x, coords.y, (TILE_W * 23) - 2, TILE_H * 6);
			mask.setVisible(false);
		}
		this.container.enableFilters();
		this.container.filters?.internal.addMask(mask);

		for (let i = 0; i < this.MAX_LOG_LENGTH; i++) {
			const display = scene.add.bitmapText(0, 0 + (i * 6), 'five').setTintMode(Phaser.TintModes.FILL).setTint(0xffffff).setDepth(1000);
			this.logs.push(display);
			this.container.add(display);
		}
	}
}

