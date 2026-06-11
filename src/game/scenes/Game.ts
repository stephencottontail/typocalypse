import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import Turret from '../../classes/Turret';
import WordGenerator from '../../classes/WordGenerator';
import { W, H, TILE_W, TILE_H } from '../../constants/measurements';
import { towers } from '../../constants/positions';
import paths from '../../data/paths';
import TypingManager from '../../plugins/TypingManager';
import { returnMapData, returnPathSequence } from '../../utils/returnMapData';
import { getSpriteByPosition } from '../../utils/getSpriteByPosition';

export class Game extends Phaser.Scene
{
	private typingManager: TypingManager;
	private generator!: WordGenerator;
	gridEngine!: GridEngine;
	camera: Phaser.Cameras.Scene2D.Camera;
	background: Phaser.GameObjects.Image;
	typingEvents: Phaser.Events.EventEmitter;

	constructor ()
	{
		super('Game');
	}

	create ()
	{
		this.generator = new WordGenerator(this);

		const turret = new Turret(this, 0x00ffff, getSpriteByPosition([5, 4]))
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
}

