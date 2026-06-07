import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import { W, H, TILE_W, TILE_H } from '../../constants/measurements';
import buildUI from '../../utils/buildUI';
import tileToWorldXY from '../../utils/tileToWorldXY';

export class Game extends Phaser.Scene
{
	private gridEngine!: GridEngine;
	camera: Phaser.Cameras.Scene2D.Camera;
	background: Phaser.GameObjects.Image;

	constructor ()
	{
		super('Game');
	}

	create ()
	{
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

		this.camera = this.cameras.main;
		this.camera.setBackgroundColor(0xffffff);

		const map_config: Phaser.Types.Tilemaps.TilemapConfig = {
			key: 'map',
			data: buildUI(),
			width: W,
			height: H,
			tileWidth: TILE_W,
			tileHeight: TILE_H
		};
		const map: Phaser.Tilemaps.Tilemap = this.make.tilemap(map_config);
		map.addTilesetImage('battlefield', 'sprites', TILE_W, TILE_H);
		map.createLayer('layer', 'battlefield', 0, 0);

		const grid_config: GridEngineConfig = {
			characters: []
		};
		this.gridEngine.create(map, grid_config);

		const prompt = '# 1234567890123456788901234567890';
		const coords = tileToWorldXY({ x: 1, y: 12 });
		const text =this.add.bitmapText(coords.x, coords.y, 'five', prompt);
		text.setTint(0xffffff)
		text.setTintMode(Phaser.TintModes.FILL);
	}
}

