import type { RotationSettings, ScreenId } from './types';

export function nextScreen(screen: ScreenId): ScreenId {
	return screen === 'main' ? 'misc' : 'main';
}

export function rotationDelayMs(rotation: RotationSettings): number | null {
	if (!rotation.enabled) return null;
	if (!Number.isFinite(rotation.seconds) || rotation.seconds <= 0) return null;
	return rotation.seconds * 1000;
}
