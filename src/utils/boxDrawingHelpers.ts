import * as _ from '../constants/boxDrawing';

export const spacer = (size: number): number[] => {
	return Array(size).fill(_._);
}

export const topBar = (size: number): number[] => {
	return [_.C, ...Array(size - 2).fill(_.B), _.E];
}

export const divider = (size: number): number[] => {
	return [_.N, ...Array(size - 2).fill(_.B), _.O];
}

export const dividerTop = (position: number): number[] => {
	return [_.N, ...Array(position - 1).fill(_.B), _.D, ...Array(40 - position - 2).fill(_.B), _.O];
}

export const dividerMiddle = (position: number): number[] => {
	return [_.A, ...Array(position - 1).fill(_._), _.A, ...Array(40 - position - 2).fill(_._), _.A];
}

export const dividerBottom = (position: number): number[] => {
	return [_.N, ...Array(position - 1).fill(_.B), _.J, ...Array(40 - position - 2).fill(_.B), _.O];
}

export const middle = (size: number): number[] => {
	return [_.A, ...Array(size - 2).fill(_._), _.A];
}

export const bottomBar = (size: number): number[] => {
	return [_.I, ...Array(size - 2).fill(_.B), _.K];
}

