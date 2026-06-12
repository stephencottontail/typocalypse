import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
import { Game as MainGame } from './scenes/Game';
import { MainMenu } from './scenes/MainMenu';
import { Preloader } from './scenes/Preloader';
import * as Phaser from 'phaser';
import { GridEngine } from 'grid-engine';
import EnemyManager from '../plugins/EnemyManager';
import TypingManager from '../plugins/TypingManager';

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 320,
    height: 180,
    parent: 'game-container',
    backgroundColor: '#028af8',
	pixelArt: true,
	plugins: {
		scene: [
			{
				key: 'enemyManager',
				plugin: EnemyManager,
				mapping: 'enemyManager'
			},
			{
				key: 'typingManager',
				plugin: TypingManager,
				mapping: 'typingManager'
			},
			{
				key: 'gridEngine',
				plugin: GridEngine,
				mapping: 'gridEngine'
			}
		]
	},
	scale: {
		mode: Phaser.Scale.FIT,
		autoCenter: Phaser.Scale.CENTER_BOTH
	},
    scene: [
		Boot,
		Preloader,
		MainMenu,
		MainGame,
		GameOver
	]
};

const StartGame = (parent: string) => {
	return new Phaser.Game({ ...config, parent });
}

export default StartGame;

