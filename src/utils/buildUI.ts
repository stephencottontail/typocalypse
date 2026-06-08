import * as _ from '../constants/boxDrawing';
import paths from '../data/paths';

const selectPath = (): number[][] => {
	const choicesCount = Object.values(paths).length;
	const choice = Math.floor(Math.random() * choicesCount);

	return paths[choice].display;
}

const buildUI = (): number[][] => {
	const battlefield = [
		[_.C, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.E],
		[_.A, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _.A],
		[_.A, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _.A],
		...selectPath(),
		[_.A, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _.A],
		[_.A, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _._, _.A],
		[_.I, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.B, _.K]
	];

	return battlefield;
}

export default buildUI;

