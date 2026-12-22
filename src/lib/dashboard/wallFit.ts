export interface WallFitInput {
	innerWidth: number;
	innerHeight: number;
	screenWidth: number;
	screenHeight: number;
	fullscreen: boolean;
	kiosk: boolean;
}

/** Large enough for a scaled 4K window after browser chrome, and for a 1080p wall. */
export function isWallFit(input: WallFitInput): boolean {
	if (input.innerWidth <= 0 || input.innerHeight <= 0) return false;

	const windowIsUsable = input.innerWidth >= 1280 && input.innerHeight >= 720;
	const screenIs4k = (input.screenWidth >= 3840 || input.screenHeight >= 2160) && windowIsUsable;
	const viewportIsWall = input.innerWidth >= 1920 && input.innerHeight >= 860;
	const fullscreenWall =
		(input.kiosk || input.fullscreen) && input.innerWidth >= 1600 && input.innerHeight >= 800;

	return screenIs4k || viewportIsWall || fullscreenWall;
}
