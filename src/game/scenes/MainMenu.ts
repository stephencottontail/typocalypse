import { Scene, GameObjects } from 'phaser';

export class MainMenu extends Scene
{
	title: GameObjects.Text;

	constructor ()
	{
		super('MainMenu');
	}

	create ()
	{
		const credits = 'This game includes the DINOFIVE font by mby, used under the\nCreative Commons Attribution 4.0 International License (CC-BY-4.0)\n- Original font: https://mby.itch.io/dinofive\n- License deed: https://creativecommons.org/licenses/by/4.0/deed.en\n- Modifications: None';
		this.title = this.add.text(12, 40, credits, {
			fontFamily: 'Arial Black', fontSize: 24, color: '#ffffff',
			wordWrap: {
				width: 400
			}
		}).setScale(0.25);

		this.input.once('pointerdown', () => {
			this.scene.start('Game');
		});
	}
}

