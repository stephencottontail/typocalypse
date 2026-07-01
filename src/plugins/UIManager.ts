import * as Phaser from 'phaser';
import { type WeaponAmmoArgs, type WeaponHeatArgs, EventBus } from '../classes/EventBus';
import { TILE_W, TILE_H, OK, WARN, FAIL, PRIMARY_AMMO, TURRET_AMMO } from '../constants';
import { Game } from '../game/scenes/Game';

export class UIManager extends Phaser.Plugins.ScenePlugin
{
	scene: Phaser.Scene;
	htopText: Phaser.GameObjects.BitmapText;
	statusDisplays: Record<string, Phaser.GameObjects.BitmapText>;
	echoText: Phaser.GameObjects.BitmapText;
	enemyText: Phaser.GameObjects.BitmapText;
	batteryValue: number;

	constructor (scene: Game, pluginManager: Phaser.Plugins.PluginManager, pluginKey: string)
	{
		super(scene, pluginManager, pluginKey);

		this.scene = scene;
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

		EventBus.on('update-sabotage-display', (args) => {
			const { word } = args;
			EventBus.emit('log', {
				content: [[`Type ${word.toUpperCase()} to reconnect`]]
			});
			this.updateEnemyText(word);
		});

		EventBus.on('clear-sabotage', () => {
			EventBus.emit('log', {
				content: [['Reconnecting...']]
			});
			this.enemyText.setText('');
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

		this.htopText = scene.add.bitmapText(TILE_W, TILE_H * 3, 'five', `BAT: [=======>]    ${this.batteryValue.toString()}\nPWR: [FAIL....]    !!!`).setTintMode(Phaser.TintModes.FILL);
		this.echoText = scene.add.bitmapText(TILE_W, TILE_H * 18, 'five').setTintMode(Phaser.TintModes.FILL);
		this.enemyText = scene.add.bitmapText(TILE_W, TILE_H * 19, 'five').setTintMode(Phaser.TintModes.FILL);

		this.statusDisplays = {
			'primary': scene.add.bitmapText(TILE_W, TILE_H * 3 + 24, 'five', `PRIMARY\nAMMO: ${PRIMARY_AMMO}    STAT: READY`).setTintMode(Phaser.TintModes.FILL),
			'turret': scene.add.bitmapText(TILE_W, TILE_H * 3 + 42, 'five', `TURRET      [>.......] \nAMMO: ${TURRET_AMMO}    STAT: DCK'D`).setTintMode(Phaser.TintModes.FILL).setCharacterTint(13, 4, 1, OK).setCharacterTint(17, 2, 2, WARN).setCharacterTint(19, 2, 1, FAIL),
			'sword': scene.add.bitmapText(TILE_W, TILE_H * 3 + 60, 'five', 'SWORD       [>.......] \nAMMO: -    STAT: DCK\'D').setTintMode(Phaser.TintModes.FILL).setCharacterTint(13, 4, 1, OK).setCharacterTint(17, 2, 2, WARN).setCharacterTint(19, 2, 1, FAIL),
			'flame': scene.add.bitmapText(TILE_W, TILE_H * 3 + 78, 'five', 'FLAME       [>.......] \nAMMO: -    STAT: DCK\'D').setTintMode(Phaser.TintModes.FILL).setCharacterTint(13, 4, 1, OK).setCharacterTint(17, 2, 2, WARN).setCharacterTint(19, 2, 1, FAIL),
			'sniper': scene.add.bitmapText(TILE_W, TILE_H * 3 + 96, 'five', 'SNIPER      [>.......] \nAMMO: -    STAT: DCK\'D').setTintMode(Phaser.TintModes.FILL).setCharacterTint(13, 4, 1, OK).setCharacterTint(17, 2, 2, WARN).setCharacterTint(19, 2, 1, FAIL)
		};

		group.addMultiple([headerText, this.htopText, this.statusDisplays.primary, this.statusDisplays.turret, this.statusDisplays.sword, this.echoText], true);
		group.setTint(0xffffff).setDepth(1000);
	}

	updateBattery (input: number)
	{
		const startingSlice = 5;
		const endingSlice = 22;
		const newBatteryValue = this.batteryValue - input;
		const batteryDisplaySegments = Math.floor(newBatteryValue / 800 * 8); // 800 = maximum battery, 8 = total number of meter segments
		const batteryArrow = batteryDisplaySegments === 1 ? ['>'] : [...Array(batteryDisplaySegments).fill('='), '>'];
		const batteryMeter = batteryArrow.join('').padEnd(8, '.');

		// TODO: add colors for battery meter
		this.batteryValue = newBatteryValue;
		this.htopText.setText(`${this.htopText.text.slice(0, startingSlice)}[${batteryMeter}]    ${this.batteryValue.toString().padStart(3, '0')}${this.htopText.text.slice(endingSlice)}`);
	}

	updateAmmo (input: WeaponAmmoArgs)
	{
		const { weapon, newAmmoTotal } = input;
		const display = this.statusDisplays[weapon];
		const lines = display.text.split('\n');
		const startingSlice = 6;
		const endingSlice = 7;

		lines[1] = `${lines[1].slice(0, startingSlice)}${newAmmoTotal}${lines[1].slice(endingSlice)}`;
		display.setText(lines.join('\n'));
	}

	updateStatus (args: Record<string, string>)
	{
		const { weapon, newStatus } = args;
		const display = this.statusDisplays[weapon];
		const lines = display.text.split('\n');
		const startingSlice = 17;
		const sliceLength = 5;

		lines[1] = `${lines[1].slice(0, startingSlice)}${newStatus.padEnd(sliceLength)}`;
		display.setText(lines.join('\n'));
	}

	updateHeat (args: WeaponHeatArgs)
	{
		const { weapon, heat } = args;
		const display = this.statusDisplays[weapon];
		const lines = display.text.split('\n');
		const startingSlice = 13;
		const endingSlice = 21;
		const heatArrow = heat === 0 ? ['>'] : [...Array(heat).fill('='), '>'];
		const newHeatString = heatArrow.join('').padEnd(8, '.');

		lines[0] = `${lines[0].slice(0, startingSlice)}${newHeatString}${lines[0].slice(endingSlice)}`;
		display.setText(lines.join('\n'));
	}

	updateEnemyText (args: string)
	{
		this.enemyText.setText(`RECONNECT: [${args}]`);
	}
}

