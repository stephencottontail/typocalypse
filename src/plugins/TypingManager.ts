import * as Phaser from 'phaser';
import { EventBus } from '../classes/EventBus';
import { prompt } from '../constants/positions';
import * as Ammo from '../constants/ammo';
import { Game } from '../game/scenes/Game';
import tileToWorldXY from '../utils/tileToWorldXY';

export type DeployArgs = {
	location: string;
}

class TypingManager extends Phaser.Plugins.ScenePlugin
{
	scene: Phaser.Scene;
	events: Phaser.Events.EventEmitter;
	promptStart: string;
	promptEnd: string;
	typedText: string;
	display: Phaser.GameObjects.BitmapText;
	primary: Phaser.GameObjects.BitmapText;
	primaryWords: string[];
	counter: number;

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
		const scene = this.scene as Game;
		const coords = tileToWorldXY(prompt);

		this.counter = 0;

		this.promptStart = '# ';
		this.promptEnd = '_';
		this.typedText = `${this.promptStart}`;
		this.display = scene.add.bitmapText(coords.x, coords.y, 'five');
		this.updateDisplay();
		this.display.setTint(0xffffff);
		this.display.setTintMode(Phaser.TintModes.FILL);
		this.display.setDepth(10000)

		this.primaryWords = scene.generator.getWords(Ammo.PRIMARY);
		EventBus.emit('load-primary', { words: this.primaryWords });
		EventBus.on('reload-complete', (args: Record<string, string | number>) => {
			const { weapon } = args;
			if (weapon === 'primary') {
				this.primaryWords = scene.generator.getWords(Ammo.PRIMARY);
				this.counter = 0;

				EventBus.emit('load-primary', { words: this.primaryWords });
			}
		});
	}

	destroy ()
	{
		super.destroy();
	}

	updateDisplay ()
	{
		this.display.setText(`${this.typedText}${this.promptEnd}`);
	}

	resetDisplay ()
	{
		this.typedText = `${this.promptStart}`;
		this.updateDisplay();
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
			this.validateInput();
			return;
		}

		this.typedText += event.key;
		this.updateDisplay();
	}

	validateInput ()
	{
		const inputParts: string[] = this.typedText.toLowerCase().replace(/\u0020{2,}/g, '\u0020').split(' ');

		switch (inputParts[1]) {
			case 'deploy':
				if (this.validDeploy(inputParts)) {
					const deployArgs: DeployArgs = {
						location: inputParts[3]
					};
					this.events.emit('log', {
						content: [['Deploying turret...']]
					});
					this.events.emit(`deploy-${inputParts[2]}`, deployArgs);
				}

				this.resetDisplay();
				break;

			case 'fire':
				console.log('fire');
				break;

			default:
				// attempt to parse something unknown as a weapon
				// command
				if (this.validWeaponCommand(inputParts)) {
					this.counter++;

					this.events.emit('primary-shot');
					this.events.emit('update-ammo-display', { weapon: 'primary', newAmmoTotal: Ammo.PRIMARY - this.counter });

					if (this.counter !== this.primaryWords.length) {
						this.events.emit('load-primary', { words: this.primaryWords.slice(this.counter) });
					} else {
						this.events.emit('reload-primary');
					}
				}

				this.resetDisplay();
				break;
		}
	}

	validWeaponCommand (input: string[]): boolean
	{
		if (input[1] === this.primaryWords[this.counter]) {
			return true;
		}

		return false;
	}

	validDeploy (input: string[]): boolean
	{
		const validWeapons = ['turret'];
		const validLocations = ['q', 'w', 'e', 'r', 'a', 's', 'd', 'f', 'z', 'x', 'c', 'v'];

		if (typeof input[2] === undefined || ! validWeapons.includes(input[2])) {
			return false;
		}

		if (typeof input[3] === undefined || ! validLocations.includes(input[3])) {
			return false;
		}

		return true;
	}
}

export default TypingManager;

