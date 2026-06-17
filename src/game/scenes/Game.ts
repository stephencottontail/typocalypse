import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import Primary from '../../classes/Primary';
import Turret from '../../classes/Turret';
import WordGenerator from '../../classes/WordGenerator';
import { W, H, TILE_W, TILE_H } from '../../constants/measurements';
import { towers } from '../../constants/positions';
import { tickRate } from '../../constants/tickRate';
import paths from '../../data/paths';
import EnemyManager from '../../plugins/EnemyManager';
import TypingManager from '../../plugins/TypingManager';
import { returnMapData, returnPathSequence } from '../../utils/returnMapData';
import { getSpriteByPosition } from '../../utils/getSpriteByPosition';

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
			this.enemyManager.spawn();
		}

		if (this.ticks % 1 === 0 && this.temp) {
			this.enemyManager.move();
		}			
	}

	create ()
	{
		this.temp = true;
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

		// const TEXT_WIDTH = 61;
		const headerText = this.add.bitmapText(8, 8, 'five', 'MechOS 3.14v24                              UPTIME 8:45 11:01');
		headerText.setTint(0xffffff);
		headerText.setTintMode(Phaser.TintModes.FILL);

		const logText = this.add.bitmapText(8 + 2, 25, 'five', 'a234567890b234567890c2\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12\n13\n14\n15\n16\n17\n18');
		logText.setTint(0xffffff);
		logText.setTintMode(Phaser.TintModes.FILL);

		const htopText = this.add.bitmapText(16*8 + 2, 25, 'five', 'a234567890b234567890c234567890d23456\n2\n3\n4\n5');
		htopText.setTint(0xffffff);
		htopText.setTintMode(Phaser.TintModes.FILL);

		const echoText = this.add.bitmapText(8, 18 * 8, 'five', 'PRIMARY: [turtle] -> next (treaty)');
		echoText.setTint(0xffffff);
		echoText.setTintMode(Phaser.TintModes.FILL);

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

