import * as Phaser from 'phaser';
import { GridEngine, GridEngineConfig } from 'grid-engine';

export class Game extends Phaser.Scene
{
	camera: Phaser.Cameras.Scene2D.Camera;
	background: Phaser.GameObjects.Image;
	private gridEngine!: GridEngine;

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
			data: [[179, 179], [179, 179]],
			width: 2,
			height: 2,
			tileWidth: 8,
			tileHeight: 8
		};
		const map: Phaser.Tilemaps.Tilemap = this.make.tilemap(map_config);
		map.addTilesetImage('battlefield', 'sprites', 8, 8);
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

