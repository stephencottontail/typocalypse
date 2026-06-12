import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import Primary from '../../classes/Primary';
import Turret from '../../classes/Turret';
import WordGenerator from '../../classes/WordGenerator';
import * as Health from '../../constants/health';
import { W, H, TILE_W, TILE_H } from '../../constants/measurements';
import { towers } from '../../constants/positions';
import paths from '../../data/paths';
import EnemyManager from '../../plugins/EnemyManager';
import TypingManager from '../../plugins/TypingManager';
import { returnMapData, returnPathSequence } from '../../utils/returnMapData';
import { getSpriteByPosition } from '../../utils/getSpriteByPosition';

type EnemyRecord = {
	sprite: Phaser.GameObjects.Sprite;
	progress: number;
	health: number;
}

export class Game extends Phaser.Scene
{
	private typingManager: TypingManager;
	enemyManager: EnemyManager;
	generator!: WordGenerator;
	gridEngine!: GridEngine;
	camera: Phaser.Cameras.Scene2D.Camera;
	pathData: number[][];
	turret: Turret;
	primary: Primary;
	tickRate: number;
	tickAccumulator: number;
	ticks: number;
	sprites: Record<string, EnemyRecord>;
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
			this.enemyManager.spawn();
		}

		if (this.ticks % 1 === 0 && this.temp) {
			this.enemyManager.move();
		}			

		// turrets
		if (this.turret.currentState !== undefined && this.turret.currentState.update) {
			this.turret.currentState.update();
		} else {
			console.log('current state of turret has no update method');
		}
	}

	create ()
	{
		this.temp = true;
		this.sprites = {
			'blinky': {
				sprite: this.add.sprite(0, 0, 'sprites', getSpriteByPosition([6, 2])).setTint(Health.HEALTH_5),
				progress: 0,
				health: 5
			}
		};
		this.tickRate = 600;
		this.tickAccumulator = 0;
		this.ticks = 0;
		this.generator = new WordGenerator(this);

		this.turret = new Turret(this, 0x00ffff, getSpriteByPosition([5, 4]))
		this.primary = new Primary(this);

		this.typingManager.create();
		this.enemyManager.create();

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

		//const sprite = this.add.sprite(-100, -100, 'sprites', getSpriteByPosition([5, 4]));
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

		while (this.tickAccumulator >= this.tickRate) {
			this.tickAccumulator -= this.tickRate;
			this.doTick();
		}
	}
}

