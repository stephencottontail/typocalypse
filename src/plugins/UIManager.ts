import * as Phaser from 'phaser';
import { type WeaponAmmoArgs, type WeaponHeatArgs, EventBus } from '../classes/EventBus';
import { OK, WARN, FAIL, PRIMARY, TURRET } from '../constants';
import { Game } from '../game/scenes/Game';

class UIManager extends Phaser.Plugins.ScenePlugin
{
	TEXT_WIDTH: number;
	MAX_LOG_LENGTH: number;
	scene: Phaser.Scene;
	logText: string[];
	logDisplay: Phaser.GameObjects.BitmapText;
	htopText: Phaser.GameObjects.BitmapText;
	statusDisplays: Record<string, Phaser.GameObjects.BitmapText>;
	echoText: Phaser.GameObjects.BitmapText;
	batteryValue: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
		this.TEXT_WIDTH = 46;
		this.MAX_LOG_LENGTH = 18;

		this.logText = [];
	}

	boot ()
	{
		EventBus.on('update-battery', (input: number) => {
			this.updateBattery(input);
		});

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
			const word = words[0];
			const nextWord = words[1] ?? '--';

			this.echoText.setText(`PRIMARY: [${word}] -> next (${nextWord})`);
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
		this.batteryValue = 800;

		const scene = this.scene as Game;
		const headerText = scene.add.bitmapText(8, 8, 'five', 'MechOS 3.14v24                              UPTIME 8:45 11:01').setTintMode(Phaser.TintModes.FILL);
		const group = scene.add.group({
			classType: Phaser.GameObjects.BitmapText
		});

		this.logDisplay = scene.add.bitmapText(8 + 2, 25, 'five').setTintMode(Phaser.TintModes.FILL);
		this.htopText = scene.add.bitmapText(16*8 + 2, 25, 'five', `BAT: [===>] ${this.batteryValue.toString()}      PWR: [FAIL] !!!`).setTintMode(Phaser.TintModes.FILL);
		this.echoText = scene.add.bitmapText(8, 18 * 8, 'five').setTintMode(Phaser.TintModes.FILL);

		this.statusDisplays = {
			'primary': scene.add.bitmapText(16*8 + 2, 25 + 6, 'five', `  P: AMMO: ${PRIMARY}  STAT: READY           `).setTintMode(Phaser.TintModes.FILL),
			'turret': scene.add.bitmapText(16*8 + 2, 25 + 12, 'five', `  T: AMMO: ${TURRET}  STAT: DOCK  [>.......]`).setTintMode(Phaser.TintModes.FILL).setCharacterTint(27, 4, 1, OK).setCharacterTint(31, 3, 2, WARN).setCharacterTint(33, 2, 1, FAIL)
		};

		group.addMultiple([headerText, this.logDisplay, this.htopText, this.statusDisplays.primary, this.statusDisplays.turret, this.echoText], true);
		group.setTint(0xffffff).setDepth(1000);
	}

	updateBattery (input: number)
	{
		const startingSlice = 5;
		const endingSlice = 15;
		const newBatteryValue = this.batteryValue - input;
		const batteryDisplaySegments = Math.floor(newBatteryValue / 800 * 4); // 800 = maximum battery, 4 = total number of meter segments
		const batteryArrow = batteryDisplaySegments === 1 ? ['>'] : [...Array(batteryDisplaySegments).fill('='), '>'];
		const batteryMeter = batteryArrow.join('').padEnd(4, '.');

		// TODO: add colors for battery meter
		this.batteryValue = newBatteryValue;
		this.htopText.setText(`${this.htopText.text.slice(0, startingSlice)}[${batteryMeter}] ${this.batteryValue.toString().padStart(3, '0')}${this.htopText.text.slice(endingSlice)}`);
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
	}
}

export default UIManager;

