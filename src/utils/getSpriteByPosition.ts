// it is so much easier to count rows and columns and let the computer
// actually calculate the frame number
export const getSpriteByPosition = (position: number[]): number => {
	const [x, y] = position;

	return (16 * x) + y;
}

