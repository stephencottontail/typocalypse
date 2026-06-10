import * as _ from '../constants/boxDrawing';

export const spacer = (size: number): number[] => {
	return Array(size).fill(_._);
}

export const topBar = (size: number): number[] => {
	return [_.C, ...Array(size - 2).fill(_.B), _.E];
}

export const middle = (size: number): number[] => {
	return [_.A, ...Array(size - 2).fill(_._), _.A];
}

export const bottomBar = (size: number): number[] => {
	return [_.I, ...Array(size - 2).fill(_.B), _.K];
}

