export interface WallFitInput {
	innerWidth: number;
	innerHeight: number;
	screenWidth: number;
	screenHeight: number;
	devicePixelRatio: number;
	fullscreen: boolean;
	kiosk: boolean;
}

export function physicalScreenSize(input: Pick<WallFitInput, 'screenWidth' | 'screenHeight' | 'devicePixelRatio'>) {
	const ratio = input.devicePixelRatio > 0 ? input.devicePixelRatio : 1;
	return {
		width: Math.round(input.screenWidth * ratio),
		height: Math.round(input.screenHeight * ratio)
	};
}

/** Windows scaling reports a 4K panel as a smaller CSS screen, so use physical pixels too. */
export function isWallFit(input: WallFitInput): boolean {
	if (input.innerWidth <= 0 || input.innerHeight <= 0) return false;

	const physical = physicalScreenSize(input);
	const displayIs4k =
		physical.width >= 3000 ||
		physical.height >= 1800 ||
		input.screenWidth >= 2560 ||
		input.screenHeight >= 1440;
	const windowCanShowBoard = input.innerWidth >= 1280 && input.innerHeight >= 680;
	const largeViewport = input.innerWidth >= 1600 && input.innerHeight >= 760;
	const fullscreenWall =
		(input.kiosk || input.fullscreen) && input.innerWidth >= 1280 && input.innerHeight >= 680;

	if (displayIs4k && windowCanShowBoard) return true;
	return largeViewport || fullscreenWall;
}
