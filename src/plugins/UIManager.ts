import * as Phaser from 'phaser';
import { EventBus } from '../classes/EventBus';
import * as Ammo from '../constants/ammo';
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
	primaryHtop: Phaser.GameObjects.BitmapText;
	turretHtop: Phaser.GameObjects.BitmapText;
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
		this.events = EventBus;

		this.events.on('primary-shot', (input: Record<string, number>) => {
			this.updatePrimaryStatus(input);
		});
		this.events.on('turret-shot', (input: Record<string, number>) => {
			this.updateTurretStatus(input);
		});

		this.events.on('load-primary', (input: Record<string, string[]>) => {
			const { words } = input;

			this.word = words[this.counter];
			this.nextWord = words[this.counter + 1] ?? '--';

			this.echoText.setText(`PRIMARY: [${this.word}] -> next (${this.nextWord})`);
		});

		this.events.on('reload-primary', () => {
			this.echoText.setText('PRIMARY: RELOADING');
			setTimeout(() => { 
				this.events.emit('reload-complete');
				this.updatePrimaryStatus({ newAmmoTotal: Ammo.PRIMARY });
			}, tickRate * 2);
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
		const headerText = scene.add.bitmapText(8, 8, 'five', 'MechOS 3.14v24                              UPTIME 8:45 11:01').setTintMode(Phaser.TintModes.FILL);
		const batteryMeter = '[===>]';
		const batteryDisplay = '800';
		this.group = scene.add.group({
			classType: Phaser.GameObjects.BitmapText
		});

		this.logDisplay = scene.add.bitmapText(8 + 2, 25, 'five').setTintMode(Phaser.TintModes.FILL);
		this.htopText = scene.add.bitmapText(16*8 + 2, 25, 'five', `BAT: ${batteryMeter} ${batteryDisplay}      PWR: [FAIL] !!!`).setTintMode(Phaser.TintModes.FILL);
		this.primaryHtop = scene.add.bitmapText(16*8 + 2, 25 + 6, 'five', `  P: AMMO: ${Ammo.PRIMARY}  STAT: FRONT           `).setTintMode(Phaser.TintModes.FILL);
		this.turretHtop = scene.add.bitmapText(16*8 + 2, 25 + 12, 'five', `  T: AMMO: ${Ammo.TURRET}  STAT: LEFT  [>.......]`).setTintMode(Phaser.TintModes.FILL);
		this.echoText = scene.add.bitmapText(8, 18 * 8, 'five', `PRIMARY: [${this.word}] -> next (${this.nextWord})`).setTintMode(Phaser.TintModes.FILL);

		this.group.addMultiple([headerText, this.logDisplay, this.htopText, this.primaryHtop, this.turretHtop, this.echoText], true);
		this.group.setTint(0xffffff).setDepth(1000);
	}

	updatePrimaryStatus (input: Record<string, number>)
	{
		const { newAmmoTotal } = input;

		this.primaryHtop.setText(`  P: AMMO: ${newAmmoTotal}  STAT: FRONT           `);
	}

	updateTurretStatus (input: Record<string, number>)
	{
		const { newAmmoTotal } = input;

		this.turretHtop.setText(`  T: AMMO: ${newAmmoTotal}  STAT: LEFT  [>.......]`);
	}

}

export default UIManager;

