import * as Phaser from 'phaser';
import { EventBus } from '../classes/EventBus';
import { tickRate } from '../constants/tickRate';
import { Game } from '../game/scenes/Game';

class UIManager extends Phaser.Plugins.ScenePlugin
{
	TEXT_WIDTH: number;
	MAX_LOG_LENGTH: number;
	scene: Phaser.Scene;
	events: Phaser.Events.EventEmitter;
	group: Phaser.GameObjects.Group;
	logText: string[];
	logDisplay: Phaser.GameObjects.BitmapText;
	htopText: Phaser.GameObjects.BitmapText;
	echoText: Phaser.GameObjects.BitmapText;
	word: string;
	nextWord: string;
	counter: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this.TEXT_WIDTH = 61;
		this.MAX_LOG_LENGTH = 18;
		this.counter = 0;

		this.logText = [];
	}

	boot ()
	{
		this.events = EventBus;

		this.events.on('load-primary', (input: Record<string, string[]>) => {
			const { words } = input;

			this.word = words[this.counter];
			this.nextWord = words[this.counter + 1] ?? '--';

			this.echoText.setText(`PRIMARY: [${this.word}] -> next (${this.nextWord})`);
		});
		this.events.on('reload-primary', () => {
			this.echoText.setText('PRIMARY: RELOADING');
			setTimeout(() => { this.events.emit('reload-complete') }, tickRate * 2); // ticks to reload primary weapon
		});
		this.events.on('log', (input: Record<string, string[]>) => {
			const { content } = input;

			this.logText.push(...content);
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

		this.group = scene.add.group({
			classType: Phaser.GameObjects.BitmapText
		});

		const headerText = scene.add.bitmapText(8, 8, 'five', 'MechOS 3.14v24                              UPTIME 8:45 11:01').setTintMode(Phaser.TintModes.FILL);
		this.logDisplay = scene.add.bitmapText(8 + 2, 25, 'five').setTintMode(Phaser.TintModes.FILL);
		this.htopText = scene.add.bitmapText(16*8 + 2, 25, 'five', 'a234567890b234567890c234567890d23456\n2\n3\n4\n5').setTintMode(Phaser.TintModes.FILL);
		this.echoText = scene.add.bitmapText(8, 18 * 8, 'five', `PRIMARY: [${this.word}] -> next (${this.nextWord})`).setTintMode(Phaser.TintModes.FILL);

		this.group.addMultiple([headerText, this.logDisplay, this.htopText, this.echoText], true);
		this.group.setTint(0xffffff).setDepth(1000);
	}
}

export default UIManager;

