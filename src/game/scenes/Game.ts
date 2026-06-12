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
	generator!: WordGenerator;
	gridEngine!: GridEngine;
	camera: Phaser.Cameras.Scene2D.Camera;
	pathData: number[][];
	turret: Turret;
	tickRate: number;
	tickAccumulator: number;
	ticks: number;
	sprites: { geId: string, sprite: Phaser.GameObjects.Sprite, position: number}[];

	constructor ()
	{
		super('Game');
	}

	doTick ()
	{
		this.ticks++;

		const mapSequence = returnPathSequence(this.pathData);

		// enemy spawning
		if (this.ticks === 1) {
		//if (this.ticks % 13 === 0 || this.ticks === 2) {
			for (let i = 0; i < 4; i++) {
				this.gridEngine.addCharacter({
					id: this.sprites[i].geId,
					labels: ['enemy'],
					sprite: this.sprites[i].sprite,
					startPosition: mapSequence[this.sprites[i].position]
				});
			}
		}

		if (this.ticks % 1 === 0 && this.sprites.length !== 0) {
			outer: for (let j = 3; j >= 0; j--) {
				this.sprites[j].position = this.sprites[j].position + 1;

				if (this.sprites[j].position == mapSequence.length - 1) {
					console.log('reached the base, that\'s a 50 DKP minus');
					for (let k = 3; k >= 0; k--) {
						this.gridEngine.removeCharacter(this.sprites[k].geId);
						this.sprites[k].sprite.destroy();
					}
					this.sprites = [];
					break outer;
				} else {
					this.gridEngine.setPosition(this.sprites[j].geId, mapSequence[this.sprites[j].position]);
				}
			}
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
		this.sprites = [
			{
				geId: 'enemy_0',
				sprite: this.add.sprite(0, 0, 'sprites', getSpriteByPosition([6, 2])),
				position: 0
			},
			{ 
				geId: 'enemy_1',
				sprite: this.add.sprite(0, 0, 'sprites', getSpriteByPosition([6, 2])),
				position: 1
			},
			{
				geId: 'enemy_2',
				sprite: this.add.sprite(0, 0, 'sprites', getSpriteByPosition([6, 2])),
				position: 2
			},
			{
				geId: 'enemy_3',
				sprite: this.add.sprite(0, 0, 'sprites', getSpriteByPosition([6, 2])),
				position: 3
			}
		];
		this.tickRate = 1100;
		this.tickAccumulator = 0;
		this.ticks = 0;
		this.generator = new WordGenerator(this);

		this.turret = new Turret(this, 0x00ffff, getSpriteByPosition([5, 4]))

		this.typingManager.create();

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

