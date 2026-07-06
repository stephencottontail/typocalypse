import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import { Primary, Turret, Sword, Flame, Sniper, EventBus, WordGenerator } from '../../classes';
import { W, H, TILE_W, TILE_H, TURRET_COLOR, SWORD_COLOR, FLAME_COLOR, SNIPER_COLOR, towers, tickRate } from '../../constants';
import paths from '../../data/paths';
import { EnemyManager, LogManager, TypingManager, UIManager, WeaponManager } from '../../plugins';
import { getSpriteByPosition, returnMapData, returnPathSequence } from '../../utils';

export class Game extends Phaser.Scene
{
	private typingManager: TypingManager;
	enemyManager: EnemyManager;
	logManager: LogManager;
	uiManager: UIManager;
	weaponManager: WeaponManager;
	generator!: WordGenerator;
	gridEngine!: GridEngine;
	camera: Phaser.Cameras.Scene2D.Camera;
	pathData: number[][];
	turret: Turret;
	sword: Sword;
	flame: Flame;
	sniper: Sniper;
	primary: Primary;
	tickAccumulator: number;
	ticks: number;
	temp: boolean;
	mapSequence: Phaser.Types.Math.Vector2Like[];

	constructor ()
	{
		super('Game');
	}

	doTick ()
	{
		this.ticks++;
		this.mapSequence = returnPathSequence(this.pathData);

		// enemy spawning
		if (this.ticks === 1) {
			EventBus.emit('log', {
				content: [
					['bbbb approaching...']
				]
			});
		}

		if (this.ticks === 2) {
			this.enemyManager.spawn();
		}

		if (this.ticks % 1 === 0 && this.temp) {
			this.enemyManager.move();
		}			
	}

	preload ()
	{
		this.load.scenePlugin({
			key: 'uiManager', 
			url: UIManager,
			sceneKey: 'uiManager' 
		});
		this.load.scenePlugin({
			key: 'logManager',
			url: LogManager,
			sceneKey: 'logManager'
		});
		this.load.scenePlugin({
			key: 'weaponManager',
			url: WeaponManager,
			sceneKey: 'weaponManager'
		});
	}

	create ()
	{
		// don't know exactly why, but we need to nudge the text up so it
		// aligns with the sprites used to build the UI
		this.add.bitmapText(24, TILE_H - 4, '5x7', 'tilt\ntilt\ntilt').setDepth(100000).setTint(0xbada55).setTintMode(Phaser.TintModes.FILL);
		for (let j = 0; j < 4; j++) {
			const bar = this.add.sprite(8, (j + 1) * 8, 'sprites', 4);
			bar.setDepth(10000).setOrigin(0);
		}
		for (let i = 0; i < 15; i++) {
			if (i == 2 || i == 5 || i == 8 || i == 11 || i == 14) {
				continue;
			}
			const foo = this.add.sprite(8, (i + 7) * 8, 'sprites', 5);
			foo.setDepth(10000).setOrigin(0);
		}
		for (let k = 0; k < 3; k++) {
			const qux = this.add.sprite(8, (k + 23) * 8, 'sprites', 3);
			qux.setDepth(10000).setOrigin(0);
		}
		this.temp = true;
		this.tickAccumulator = 0;
		this.ticks = 0;
		this.generator = new WordGenerator(this);

		const choice = Math.floor(Math.random() * Object.values(paths).length);
		this.pathData = paths[choice];
		const mapData = returnMapData(this.pathData);
		const mapConfig: Phaser.Types.Tilemaps.TilemapConfig = {
			key: 'map',
			data: mapData,
			width: W,
			height: H,
			tileWidth: TILE_W,
			tileHeight: TILE_H
		};
		const map: Phaser.Tilemaps.Tilemap = this.make.tilemap(mapConfig);
		map.addTilesetImage('battlefield', 'sprites', TILE_W, TILE_H);
		map.createLayer('layer', 'battlefield', 0, 0);
		Object.values(towers).forEach((tower) => {
			const tile = map.getTileAt(tower.x, tower.y);

			if (tile !== null) {
				tile.tint = 0x999999;
			}
		});

		const gridConfig: GridEngineConfig = {
			characters: []
		};
		this.gridEngine.create(map, gridConfig);

		this.uiManager.create();
		this.typingManager.create();
		this.enemyManager.create();
		this.logManager.create();

		this.turret = new Turret(this, TURRET_COLOR, getSpriteByPosition([5, 4]))
		this.sword = new Sword(this, SWORD_COLOR, getSpriteByPosition([5, 3]));
		this.flame = new Flame(this, FLAME_COLOR, getSpriteByPosition([4, 6]));
		this.sniper = new Sniper(this, SNIPER_COLOR, getSpriteByPosition([4, 12]));
		this.primary = new Primary(this);
		this.weaponManager.create({
			turret: this.turret,
			sword: this.sword,
			flame: this.flame,
			sniper: this.sniper
		});

		EventBus.emit('log', {
			content: [
				['MechOS 3.14v24'],
				['(c) 2089 Apollo Corp.'],
				[''],
				['POWER'],
				['BAT: [==============>]'],
				['PWR: [FAIL...........]'],
				[''],
				['System Ready'],
				['']
			]
		});

		this.camera = this.cameras.main;
		this.camera.setBackgroundColor(0x000000);
	}

	update (_time: number, delta: number)
	{
		this.tickAccumulator += delta;

		while (this.tickAccumulator >= tickRate) {
			this.tickAccumulator -= tickRate;
			this.doTick();
		}
	}
}

