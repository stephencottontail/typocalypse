import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import { EventBus } from '../../classes/EventBus';
import Primary from '../../classes/Primary';
import Turret from '../../classes/Turret';
import WordGenerator from '../../classes/WordGenerator';
import { W, H, TILE_W, TILE_H } from '../../constants/measurements';
import { towers } from '../../constants/positions';
import { tickRate } from '../../constants/tickRate';
import paths from '../../data/paths';
import EnemyManager from '../../plugins/EnemyManager';
import TypingManager from '../../plugins/TypingManager';
import UIManager from '../../plugins/UIManager';
import { LogManager } from '../../plugins/LogManager';
import { returnMapData, returnPathSequence } from '../../utils/returnMapData';
import { getSpriteByPosition } from '../../utils/getSpriteByPosition';

export class Game extends Phaser.Scene
{
	private typingManager: TypingManager;
	enemyManager: EnemyManager;
	uiManager: UIManager;
	logManager: LogManager;
	generator!: WordGenerator;
	gridEngine!: GridEngine;
	camera: Phaser.Cameras.Scene2D.Camera;
	pathData: number[][];
	turret: Turret;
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
	}

	create ()
	{
		this.temp = true;
		this.tickAccumulator = 0;
		this.ticks = 0;
		this.generator = new WordGenerator(this);

		this.turret = new Turret(this, 0x00ffff, getSpriteByPosition([5, 4]))
		this.primary = new Primary(this);

		this.uiManager.create();
		this.logManager.create();
		this.typingManager.create();
		this.enemyManager.create();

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

