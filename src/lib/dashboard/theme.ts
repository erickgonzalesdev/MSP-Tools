import type { Branding } from './types';

const THEME_VARS = [
	'--background',
	'--foreground',
	'--card',
	'--card-foreground',
	'--primary',
	'--primary-foreground',
	'--accent',
	'--ring',
	'--muted-foreground',
	'--border'
] as const;

export function applyBranding(branding: Branding, root: HTMLElement = document.documentElement) {
	if (!branding.background && !branding.card && !branding.accent) {
		for (const name of THEME_VARS) root.style.removeProperty(name);
		return;
	}

	if (branding.background) {
		root.style.setProperty('--background', branding.background);
		root.style.setProperty('--foreground', contrastForeground(branding.background));
	}
	if (branding.card) {
		root.style.setProperty('--card', branding.card);
		root.style.setProperty('--card-foreground', contrastForeground(branding.card));
	}
	if (branding.accent) {
		root.style.setProperty('--primary', branding.accent);
		root.style.setProperty('--accent', branding.accent);
		root.style.setProperty('--ring', branding.accent);
		root.style.setProperty('--primary-foreground', contrastForeground(branding.accent));
	}

	const surface = branding.card || branding.background;
	if (surface) {
		const lightSurface = contrastForeground(surface) === '#0f172a';
		root.style.setProperty('--muted-foreground', lightSurface ? '#3f3f46' : '#a1a1aa');
		root.style.setProperty('--border', lightSurface ? '#d4d4d8' : 'rgb(255 255 255 / 0.12)');
	}
}

export function contrastForeground(color: string): string {
	const rgb = parseHex(color);
	if (!rgb) return '#f8fafc';
	const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
	return luminance > 0.6 ? '#0f172a' : '#f8fafc';
}

function parseHex(color: string): { r: number; g: number; b: number } | null {
	const hex = color.trim().replace('#', '');
	if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
	return {
		r: Number.parseInt(hex.slice(0, 2), 16),
		g: Number.parseInt(hex.slice(2, 4), 16),
		b: Number.parseInt(hex.slice(4, 6), 16)
	};
}
