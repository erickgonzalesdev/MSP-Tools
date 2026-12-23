import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { defaultDocument, documentError, parseDocument } from './document';
import type { DashboardDocument } from './types';

export function parseYamlConfig(text: string): {
	document: DashboardDocument | null;
	error: string | null;
} {
	let raw: unknown;
	try {
		raw = parseYaml(text);
	} catch {
		return { document: null, error: 'The YAML file could not be parsed.' };
	}
	const document = parseDocument(raw);
	if (!document) {
		return {
			document: null,
			error: documentError(raw) ?? 'The YAML file is not a valid dashboard configuration.'
		};
	}
	return { document, error: null };
}

export function serializeYamlConfig(document: DashboardDocument): string {
	return stringifyYaml(toYamlDocument(document), { lineWidth: 0 });
}

export function defaultYamlConfig(): string {
	return serializeYamlConfig(defaultDocument());
}

function toYamlDocument(document: DashboardDocument) {
	return {
		version: 1,
		branding: {
			logo: document.branding.logoFile,
			logoPlacement: document.branding.logoPlacement,
			background: document.branding.background,
			card: document.branding.card,
			accent: document.branding.accent
		},
		schedule: document.pollSchedule,
		alertMuted: document.alertMuted,
		rotation: document.rotation,
		feeds: document.feeds,
		boards: document.boards,
		pages: {
			main: {
				id: 'main',
				title: document.pages.main.title,
				tiles: document.pages.main.tiles
			},
			misc: {
				id: 'misc',
				title: document.pages.misc.title,
				tiles: document.pages.misc.tiles
			}
		}
	};
}
