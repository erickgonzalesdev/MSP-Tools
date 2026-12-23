import { invoke } from '@tauri-apps/api/core';

export type PlaybackStatus = 'playing' | 'paused' | 'stopped' | 'idle';
export type MediaAction = 'previous' | 'play' | 'pause' | 'next';

export interface NowPlaying {
	available: boolean;
	title: string | null;
	artist: string | null;
	status: PlaybackStatus;
	volume: number | null;
}

export function desktopMediaAvailable(): boolean {
	return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function readNowPlaying(): Promise<NowPlaying> {
	return invoke<NowPlaying>('now_playing');
}

export async function sendMediaAction(action: MediaAction): Promise<void> {
	await invoke('media_control', { action });
}

export function clampVolume(percent: number): number {
	if (!Number.isFinite(percent)) return 0;
	return Math.min(100, Math.max(0, Math.round(percent)));
}

export async function setMediaVolume(percent: number): Promise<void> {
	await invoke('media_volume', { percent: clampVolume(percent) });
}
