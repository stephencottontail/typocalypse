import * as Phaser from 'phaser';
import { EventBus } from '../classes/EventBus';
import { prompt } from '../constants/positions';
import { Game } from '../game/scenes/Game';
import tileToWorldXY from '../utils/tileToWorldXY';

class TypingManager extends Phaser.Plugins.ScenePlugin
{
	scene: Phaser.Scene;
	events: Phaser.Events.EventEmitter;
	promptStart: string;
	promptEnd: string;
	typedText: string;
	display: Phaser.GameObjects.BitmapText;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
	}

	boot ()
	{
		this.scene.input.keyboard?.on('keydown', this.handleKeyboardInput, this)
		this.events = EventBus;
	}

	create ()
	{
		const coords = tileToWorldXY(prompt);

		this.promptStart = '# ';
		this.promptEnd = '_';
		this.typedText = `${this.promptStart}`;
		this.display = this.scene.add.bitmapText(coords.x, coords.y, 'five');
		this.updateDisplay();
		this.display.setTint(0xffffff);
		this.display.setTintMode(Phaser.TintModes.FILL);
		this.display.setDepth(10000)
	}

	updateDisplay ()
	{
		this.display.setText(`${this.typedText}${this.promptEnd}`);
	}

	destroy ()
	{
		super.destroy();
	}

	handleKeyboardInput (event: KeyboardEvent)
	{
		if (event.repeat) {
			return;
		}

		// Shift, Ctrl, Opt, Meta
		if (event.keyCode === 16 || event.keyCode === 17 || event.keyCode === 18 || event.keyCode === 91) {
			return;
		}

		// Backspace
		if (event.keyCode === 8) {
			if (this.typedText !== this.promptStart) {
				this.typedText = this.typedText.slice(0, -1);
				this.updateDisplay();
			}
			return;
		}

		// Enter
		if (event.keyCode === 13) {
			this.events.emit('word');
			console.log(this.typedText.split(' '));
			return;
		}

		this.typedText += event.key;
		this.updateDisplay();
	}
}

export default TypingManager;

