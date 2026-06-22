const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;

export const formatLogDisplay = (timestamp: number, content: string): string => {
	let display;
	const seconds = timestamp / MILLISECONDS_PER_SECOND;

	// at 1000 seconds change to XXmXX
	if (seconds > 999) {
		const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
		const remainder = Math.floor(seconds % 60);

		display = `${minutes}m${remainder}`;
	} else {
		display = Math.trunc(seconds * 10) / 10; // quick hack to truncate down to 1 decimal place w/o rounding
	}

	return `[${display.toString().padStart(5, '0')}] ${content}`;
};

