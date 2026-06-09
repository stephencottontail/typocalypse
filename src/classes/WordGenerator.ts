import * as Phaser from 'phaser';
import wordList from '../data/t-words.json' with { type: 'json' }

class WordGenerator {
	scene: Phaser.Scene;
	shuffled: string[];
	count: number;
	totalWords: number;

	constructor (scene: Phaser.Scene)
	{
		this.scene = scene;
		this.shuffled = this.shuffle(wordList);
		this.count = 0;
		this.totalWords = wordList.length;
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

			words.push(word.toLowerCase());
			this.count++;

			if (this.count === this.totalWords) {
				this.shuffled = this.shuffle(wordList);
			}
		}

		return words;
	}
}

export default WordGenerator;

