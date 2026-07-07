import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import { Primary, Turret, Sword, Flame, Sniper, EventBus, WordGenerator } from '../../classes';
import { W, H, TILE_W, TILE_H, TURRET_COLOR, SWORD_COLOR, FLAME_COLOR, SNIPER_COLOR, towers, tickRate } from '../../constants';
import paths from '../../data/paths';
import { EnemySpawner, EnemyManager, LogManager, TypingManager, UIManager, WeaponManager } from '../../plugins';
import { getSpriteByPosition, returnMapData, returnPathSequence, returnFlyingSequence } from '../../utils';

export class Game extends Phaser.Scene
{
	private typingManager: TypingManager;
	enemyManager: EnemyManager;
	enemySpawner: EnemySpawner;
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
	ticksToSpawn: number;
	warningTick: number;
	mapSequence: Phaser.Types.Math.Vector2Like[];
	flyingSequence: Phaser.Types.Math.Vector2Like[];
	weaponLayer: Phaser.GameObjects.Layer;
	enemyLayer: Phaser.GameObjects.Layer;

	constructor ()
	{
		super('Game');
	}

	doTick ()
	{
		this.ticks++;

		if (this.ticks % 1 === 0) {
			this.enemyManager.move();
		}			

		// enemy spawning
		if (this.ticksToSpawn !== 0) {
			this.ticksToSpawn--;

			if (this.ticksToSpawn == this.warningTick) {
				this.enemyManager.logIncoming();
			}

			if (this.ticksToSpawn == 0) {
				this.enemyManager.enemySpawner.spawn();
			}
		}
	}

	preload ()
	{
		this.load.scenePlugin({
			key: 'enemySpawner',
			url: EnemySpawner,
			sceneKey: 'enemySpawner'
		});
		this.load.scenePlugin({
			key: 'enemyManager',
			url: EnemyManager,
			sceneKey: 'enemyManager'
		}),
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
		this.tickAccumulator = 0;
		this.ticks = 0;
		this.ticksToSpawn = 0;
		this.warningTick = 2;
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

		this.mapSequence = returnPathSequence(this.pathData);
		this.flyingSequence = returnFlyingSequence();

		this.uiManager.create();
		this.typingManager.create();
		this.enemySpawner.create();
		this.enemyManager.create();
		this.logManager.create();

		this.weaponLayer = this.add.layer();
		this.enemyLayer = this.add.layer();
		this.weaponLayer.setDepth(10);
		this.enemyLayer.setDepth(11);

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
		const enemies = this.enemyManager.getRegistry();

		if (enemies.size === 0 && this.ticksToSpawn === 0) {
			this.ticksToSpawn = 3;
		}

		this.tickAccumulator += delta;

		while (this.tickAccumulator >= tickRate) {
			this.tickAccumulator -= tickRate;
			this.doTick();
		}
	}
}

