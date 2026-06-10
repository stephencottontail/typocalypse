import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import Turret from '../../classes/Turret';
import WordGenerator from '../../classes/WordGenerator';
import { W, H, TILE_W, TILE_H } from '../../constants/measurements';
import paths from '../../data/paths';
import TypingManager from '../../plugins/TypingManager';
import { returnMapData, returnPathSequence } from '../../utils/returnMapData';

export class Game extends Phaser.Scene
{
	private gridEngine!: GridEngine;
	private typingManager: TypingManager;
	private generator!: WordGenerator;
	camera: Phaser.Cameras.Scene2D.Camera;
	background: Phaser.GameObjects.Image;

	constructor ()
	{
		super('Game');
	}

	create ()
	{
		this.generator = new WordGenerator(this);

		const turret = new Turret(this);
		console.log(turret.scene.generator);

		this.typingManager.create();

		const choice = Math.floor(Math.random() * Object.values(paths).length);
		const pathData = paths[choice];
		const mapData = returnMapData(pathData);
		const mapSequence = returnPathSequence(pathData);
		console.log(mapSequence);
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

		const gridConfig: GridEngineConfig = {
			characters: []
		};
		this.gridEngine.create(map, gridConfig);

		this.camera = this.cameras.main;
		this.camera.setBackgroundColor(0x000000);
	}
}

