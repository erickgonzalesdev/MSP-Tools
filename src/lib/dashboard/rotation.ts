import { visibleBoards } from './boards';
import type { BoardChoice, RotationSettings, ScreenId } from './types';

export function nextScreen(screen: ScreenId, boards: BoardChoice[]): ScreenId {
	const order = visibleBoards(boards).map((board) => board.id);
	const index = order.indexOf(screen);
	if (index < 0) return order[0] ?? 'main';
	return order[(index + 1) % order.length] ?? 'main';
}

export function rotationDelayMs(rotation: RotationSettings): number | null {
	if (!rotation.enabled) return null;
	if (!Number.isFinite(rotation.seconds) || rotation.seconds <= 0) return null;
	return rotation.seconds * 1000;
}
