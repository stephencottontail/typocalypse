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
	typedText: string;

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

		this.camera = this.cameras.main;
		this.camera.setBackgroundColor(0x000000);

		const promptStart = '# ';
		this.typedText = `${promptStart}`;
		const coords = tileToWorldXY(prompt);
		const text = this.add.bitmapText(coords.x, coords.y, 'five', this.typedText);
		text.setTint(0xffffff);
		text.setTintMode(Phaser.TintModes.FILL);
		this.input.keyboard?.on('keydown', (event: KeyboardEvent): void => {
			if (event.repeat) {
				return;
			}

			// Shift, Ctrl, Opt, Meta
			if (event.keyCode === 16 || event.keyCode === 17 || event.keyCode === 18 || event.keyCode === 91) {
				return;
			}

			// Backspace
			if (event.keyCode === 8) {
				if (this.typedText.length > 2) {
					this.typedText = this.typedText.slice(0, -1);
					text.setText(this.typedText);
				}
				return;
			}

			// Enter
			if (event.keyCode === 13) {
				console.log(this.typedText.split(' '));
				return;
			}

			this.typedText += event.key;
			text.setText(this.typedText);
		});
	}
}

