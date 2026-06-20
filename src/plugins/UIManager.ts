import * as Phaser from 'phaser';
import { type WeaponAmmoArgs, type WeaponHeatArgs, EventBus } from '../classes/EventBus';
import { OK, WARN, FAIL } from '../constants';
import * as Ammo from '../constants/ammo';
import { Game } from '../game/scenes/Game';

class UIManager extends Phaser.Plugins.ScenePlugin
{
	TEXT_WIDTH: number;
	MAX_LOG_LENGTH: number;
	scene: Phaser.Scene;
	group: Phaser.GameObjects.Group;
	logText: string[];
	logDisplay: Phaser.GameObjects.BitmapText;
	htopText: Phaser.GameObjects.BitmapText;
	statusDisplays: Record<string, Phaser.GameObjects.BitmapText>;
	echoText: Phaser.GameObjects.BitmapText;
	word: string;
	nextWord: string;
	counter: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this.TEXT_WIDTH = 46;
		this.MAX_LOG_LENGTH = 18;
		this.counter = 0;

		this.logText = [];
	}

	boot ()
	{
		EventBus.on('update-ammo-display', (input: WeaponAmmoArgs) => {
			this.updateAmmo(input);
		});

		EventBus.on('update-weapon-status', (input: Record<string, string>) => {
			this.updateStatus(input);
		});

		EventBus.on('update-heat-display', (input: WeaponHeatArgs) => {
			this.updateHeat(input);
		});

		
		EventBus.on('load-primary', (input: Record<string, string[]>) => {
			const { words } = input;

			this.word = words[this.counter];
			this.nextWord = words[this.counter + 1] ?? '--';

			this.echoText.setText(`PRIMARY: [${this.word}] -> next (${this.nextWord})`);
		});

		EventBus.on('reload-primary', () => {
			this.echoText.setText('PRIMARY: RELOADING');
		});

		EventBus.on('log', (input: Record<string, string[]>) => {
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
		const headerText = scene.add.bitmapText(8, 8, 'five', 'MechOS 3.14v24                              UPTIME 8:45 11:01').setTintMode(Phaser.TintModes.FILL);
		const batteryMeter = '[===>]';
		const batteryDisplay = '800';
		this.group = scene.add.group({
			classType: Phaser.GameObjects.BitmapText
		});

		this.logDisplay = scene.add.bitmapText(8 + 2, 25, 'five').setTintMode(Phaser.TintModes.FILL);
		this.htopText = scene.add.bitmapText(16*8 + 2, 25, 'five', `BAT: ${batteryMeter} ${batteryDisplay}      PWR: [FAIL] !!!`).setTintMode(Phaser.TintModes.FILL);
		this.echoText = scene.add.bitmapText(8, 18 * 8, 'five', `PRIMARY: [${this.word}] -> next (${this.nextWord})`).setTintMode(Phaser.TintModes.FILL);

		this.statusDisplays = {
			'primary': scene.add.bitmapText(16*8 + 2, 25 + 6, 'five', `  P: AMMO: ${Ammo.PRIMARY}  STAT: FRONT           `).setTintMode(Phaser.TintModes.FILL),
			'turret': scene.add.bitmapText(16*8 + 2, 25 + 12, 'five', `  T: AMMO: ${Ammo.TURRET}  STAT: DOCK  [>.......]`).setTintMode(Phaser.TintModes.FILL)
		};

		this.group.addMultiple([headerText, this.logDisplay, this.htopText, this.statusDisplays.primary, this.statusDisplays.turret, this.echoText], true);
		this.group.setTint(0xffffff).setDepth(1000);
	}

	updateAmmo (input: WeaponAmmoArgs)
	{
		const { weapon, newAmmoTotal } = input;
		const display = this.statusDisplays[weapon];
		const startingSlice = 11;
		const endingSlice = 13;

		display.setText(`${display.text.slice(0, startingSlice)}${newAmmoTotal} ${display.text.slice(endingSlice)}`);
	}

	updateStatus (args: Record<string, string>)
	{
		const { weapon, newStatus } = args;
		const display = this.statusDisplays[weapon];
		const startingSlice = 19;
		const endingSlice = 26;
		const sliceLength = 5;

		display.setText(`${display.text.slice(0, startingSlice)} ${newStatus.padEnd(sliceLength)} ${display.text.slice(endingSlice)}`);
	}

	updateHeat (args: WeaponHeatArgs)
	{
		const { weapon, heat } = args;
		const display = this.statusDisplays[weapon];
		const startingSlice = 27;
		const heatArrow = heat === 0 ? ['>'] : [...Array(heat).fill('='), '>'];
		const newHeatString = heatArrow.join('').padEnd(8, '.');

		display.setText(`${display.text.slice(0, startingSlice)}${newHeatString}]`);

		if (heat > 6) {
			display.setCharacterTint(startingSlice, heat, 1, FAIL);
		} else if (heat >= 4 && heat <=6 ) {
			display.setCharacterTint(startingSlice, heat, 1, WARN);
		} else {
			display.setCharacterTint(startingSlice, heat, 1, OK);
		}
	}

}

export default UIManager;

