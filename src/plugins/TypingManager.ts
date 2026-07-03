import * as Phaser from 'phaser';
import { type DeployArgs, EventBus } from '../classes/EventBus';
import { PRIMARY_AMMO, prompt } from '../constants';
import { Game } from '../game/scenes/Game';
import { tileToWorldXY } from '../utils';

type DeployCommand = [string, 'turret' | 'sword' | 'flame' | 'sniper', string];
type WeaponCommand = [string, 'turret' | 'sword' | 'flame' | 'sniper'];

export class TypingManager extends Phaser.Plugins.ScenePlugin
{
	scene: Phaser.Scene;
	events: Phaser.Events.EventEmitter;
	promptStart: string;
	promptEnd: string;
	typedText: string;
	display: Phaser.GameObjects.BitmapText;
	primaryWords: string[];
	sabotageWord: string;
	counter: number;
	validWeapons: string[];
	locationMap: Map<'turret' | 'sword' | 'flame' | 'sniper', string>;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this.locationMap = new Map();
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
		this.validWeapons = ['turret', 'sword', 'flame', 'sniper'];

		this.promptStart = '# ';
		this.promptEnd = '_';
		this.typedText = `${this.promptStart}`;
		this.display = scene.add.bitmapText(coords.x, coords.y, 'five');
		this.updateDisplay();
		this.display.setTint(0xffffff);
		this.display.setTintMode(Phaser.TintModes.FILL);
		this.display.setDepth(10000)
		this.primaryWords = scene.generator.getWords(PRIMARY_AMMO);
		this.sabotageWord = '';

		EventBus.emit('load-primary', { words: this.primaryWords });
		EventBus.on('reload-primary-complete', () => {
			this.primaryWords = scene.generator.getWords(PRIMARY_AMMO);
			this.counter = 0;

			EventBus.emit('load-primary', { words: this.primaryWords });
		});
		EventBus.on('sabotage', (args) => {
			const { key } = args;
			if (this.sabotageWord === '') {
				this.sabotageWord = scene.generator.getEnemyWord();

				EventBus.emit('update-sabotage-display', { word: this.sabotageWord });
			}

			key.forEach((key) => {
				EventBus.emit('log', {
					content: [[`${key.toUpperCase()}: Connection closed by remote host`]]
				});
			});
		});
		EventBus.on('clear-sabotage', () => {
			this.sabotageWord = '';
		});
	}

	// TODO: don't forget to add this to all other plugins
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
		const inputParts: string[] = this.typedText.toLowerCase().replace(/\u0020{2,}/g, '\u0020').split(' ').slice(1);

		switch (inputParts[0]) {
			case 'deploy':
				if (this.validDeploy(inputParts)) {
					const deployArgs: DeployArgs = {
						key: inputParts[1],
						location: inputParts[2]
					};
					try {
						this.events.emit('log', {
							content: [[`Deploying ${inputParts[1].toUpperCase()}...`]]
						});
						this.events.emit('deploy', deployArgs);
						this.locationMap.set(inputParts[1], inputParts[2]);
					} catch (e) {
						this.events.emit('log', {
							content: [['Deploy failed']]
						});
					}
				}

				this.resetDisplay();
				break;

			case 'recall':
				if (this.validRecall(inputParts as WeaponCommand)) {
					try {
						this.events.emit('log', {
							content: [[`Recalling ${inputParts[1].toUpperCase()}...`]]
						});
						this.events.emit('recall', { key: inputParts[1] });
					} catch (e) {
						this.events.emit('log', {
							content: [['Recall failed']]
						});
					}
				}
				
				this.resetDisplay();
				break;

			case 'vent':
				if (this.validVent(inputParts as WeaponCommand)) {
					try {
						this.events.emit('vent', { key: inputParts[1] });
					} catch (e) {
						this.events.emit('log', {
							content: [['Vent failed']]
						});
					}
				}

				this.resetDisplay();
				break;

			default:
				// is this a sabotage word
				if (this.validSabotageWord(inputParts)) {
					this.events.emit('clear-sabotage');
				}

				// is this a loaded word
				if (this.validPrimaryWord(inputParts)) {
					this.counter++;

					this.events.emit('shot-primary');
					this.events.emit('update-ammo-display', { weapon: 'primary', newAmmoTotal: PRIMARY_AMMO - this.counter });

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


	validSabotageWord (input: string[]): boolean
	{
		if (input[0] === this.sabotageWord) {
			return true;
		}

		return false;
	}

	validPrimaryWord (input: string[]): boolean
	{
		if (input[0] === this.primaryWords[this.counter]) {
			return true;
		}

		return false;
	}

	// TODO: we should move checks: these should only validate typing and
	// weapon manager should check whether command can be completed
	validDeploy (input: string[]): input is DeployCommand
	{
		const validLocations = ['q', 'w', 'e', 'r', 'a', 's', 'd', 'f', 'z', 'x', 'c', 'v'];

		if (typeof input[1] === undefined || ! this.validWeapons.includes(input[1])) {
			EventBus.emit('log', {
				content: [[`${input[1].toUpperCase()}: invalid weapon`]]
			});
			return false;
		}

		if (typeof input[2] === undefined || ! validLocations.includes(input[2])) {
			EventBus.emit('log', {
				content: [[`${input[2].toUpperCase()}: invalid location`]]
			});
			return false;
		}

		if ([...this.locationMap.values()].includes(input[2])) {
			EventBus.emit('log', {
				content: [[`${input[2].toUpperCase()}: occupied`]]
			});

			return false;
		}

		return true;
	}

	validVent (input: WeaponCommand): boolean
	{
		if (typeof input[1] === undefined || ! this.validWeapons.includes(input[1])) {
			return false;
		}

		return true;
	}

	validRecall (input: WeaponCommand): boolean
	{
		if (this.locationMap.get(input[1]) === undefined) {
			EventBus.emit('log', {
				content: [[`${input[1].toUpperCase()}: not deployed`]]
			});

			return false;
		}

		if (typeof input[1] === undefined || ! this.validWeapons.includes(input[1])) {
			return false;
		}

		return true;
	}
}

