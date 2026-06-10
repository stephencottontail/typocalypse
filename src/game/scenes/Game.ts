import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import Turret from '../../classes/Turret';
import WordGenerator from '../../classes/WordGenerator';
import { W, H, TILE_W, TILE_H } from '../../constants/measurements';
import { prompt } from '../../constants/positions';
import paths from '../../data/paths';
import { returnMapData, returnPathSequence } from '../../utils/returnMapData';
import tileToWorldXY from '../../utils/tileToWorldXY';

export class Game extends Phaser.Scene
{
	private gridEngine!: GridEngine;
	camera: Phaser.Cameras.Scene2D.Camera;
	background: Phaser.GameObjects.Image;
	generator: WordGenerator;

	constructor ()
	{
		super('Game');
	}

	create ()
	{
		this.generator = new WordGenerator(this);
		console.log(this.generator.getWords());

		const turret = new Turret(this);
		console.log(turret.scene.generator);

		const config = {
			image: 'font',
			width: 5,
			height: 6,
			chars: Phaser.GameObjects.RetroFont.TEXT_SET1,
			charsPerRow: 16,
			'offset.x': 0,
			'offset.y': 12,
			'spacing.x': 0,
			'spacing.y': 0,
			lineSpacing: 0
		}
		this.cache.bitmapFont.add('five', Phaser.GameObjects.RetroFont.Parse(this, config));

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

		const promptStart = '# ';
		const promptText = promptStart + '1234567890123456788901234567890';
		const coords = tileToWorldXY(prompt);
		const text = this.add.bitmapText(coords.x, coords.y, 'five', promptText);
		text.setTint(0xffffff);
		text.setTintMode(Phaser.TintModes.FILL);

		this.camera = this.cameras.main;
		this.camera.setBackgroundColor(0x000000);
	}
}

