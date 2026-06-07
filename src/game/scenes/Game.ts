import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';
import { W, H, TILE_W, TILE_H } from '../../constants/measurements';
import { buildUI } from '../../utils/buildUI';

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
		this.camera = this.cameras.main;
		this.camera.setBackgroundColor(0x12112b);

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

		this.input.once('pointerdown', () => {
			this.scene.start('GameOver');
		});
	}
}

