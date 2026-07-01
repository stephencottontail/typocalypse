import * as Phaser from 'phaser';
import wordList from '../data/t-words.json' with { type: 'json' }
import qWords from '../data/q-words.json' with { type: 'json' }

export class WordGenerator
{
	scene: Phaser.Scene;
	shuffled: string[];
	count: number;
	totalWords: number;

	constructor (scene: Phaser.Scene)
	{
		this.scene = scene;
		this.shuffled = this.shuffle([...wordList, ...qWords]);
		this.count = 0;
		this.totalWords = this.shuffled.length;
	}

	shuffle (array: string[])
	{
		const shuffled = [...array]; 

		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));

			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
		}

		return shuffled;
	}

	getWords (count = 10): string[]
	{
		let words: string[] = [];

		while (words.length < count) {
			let index: number = this.count % this.shuffled.length;
			let word: string = this.shuffled[index];

			if (word.startsWith('t')) {
				words.push(word.toLowerCase());
			}
			this.count++;

			if (this.count === this.totalWords) {
				this.shuffled = this.shuffle(wordList);
			}
		}

		return words;
	}

	getEnemyWord (): string
	{
		let word = '';

		while (word === '') {
			let index = this.count % this.shuffled.length;

			if (this.shuffled[index].startsWith('q')) {
				word = this.shuffled[index];
			}
			this.count++;

			if (this.count === this.totalWords) {
				this.shuffled = this.shuffle(wordList);
			}
		}
		
		return word;
	}
}

