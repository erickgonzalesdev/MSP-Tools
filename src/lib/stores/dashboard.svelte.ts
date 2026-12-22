import { defaultDocument, moveTile, parseDocument } from '$lib/dashboard/document';
import { hashForPage, pageFromHash } from '$lib/dashboard/pages';
import { scheduleError } from '$lib/dashboard/pollSchedule';
import { applyBranding } from '$lib/dashboard/theme';
import {
	MAX_LOGO_BYTES,
	STORAGE_KEY,
	type Branding,
	type DashboardDocument,
	type PageId,
	type PollSchedule
} from '$lib/dashboard/types';

class DashboardStore {
	doc = $state.raw<DashboardDocument>(defaultDocument());
	pageId = $state<PageId>('classic');
	editing = $state(false);
	brandingOpen = $state(false);
	scheduleOpen = $state(false);
	logoError = $state<string | null>(null);
	importError = $state<string | null>(null);
	scheduleError = $state<string | null>(null);

	page = $derived(this.doc.pages[this.pageId]);
	visibleTiles = $derived(this.page.tiles.filter((tile) => tile.visible));

	load() {
		const stored = readStoredDocument();
		if (stored) this.doc = stored;
		this.pageId = pageFromHash(window.location.hash);
		if (!window.location.hash) window.location.hash = hashForPage('classic');
		applyBranding(this.doc.branding);
	}

	syncHash() {
		this.pageId = pageFromHash(window.location.hash);
	}

	openPage(pageId: PageId) {
		this.pageId = pageId;
		window.location.hash = hashForPage(pageId);
	}

	setEditing(editing: boolean) {
		this.editing = editing;
	}

	setTileVisible(tileId: string, visible: boolean) {
		this.updatePageTiles(
			this.page.tiles.map((tile) => (tile.id === tileId ? { ...tile, visible } : tile))
		);
	}

	moveTile(tileId: string, direction: -1 | 1) {
		this.updatePageTiles(moveTile(this.page.tiles, tileId, direction));
	}

	setBranding(patch: Partial<Branding>) {
		this.doc = {
			...this.doc,
			branding: { ...this.doc.branding, ...patch }
		};
		this.persist();
		applyBranding(this.doc.branding);
	}

	async setLogo(file: File | null) {
		this.logoError = null;
		if (!file) {
			this.setBranding({ logoDataUrl: null });
			return;
		}
		if (file.size > MAX_LOGO_BYTES) {
			this.logoError = 'Logo must be 200 KB or smaller.';
			return;
		}
		const logoDataUrl = await readFileAsDataUrl(file);
		this.setBranding({ logoDataUrl });
	}

	setAlertMuted(alertMuted: boolean) {
		this.doc = { ...this.doc, alertMuted };
		this.persist();
	}

	setPollSchedule(schedule: PollSchedule | null): boolean {
		this.scheduleError = null;
		if (schedule) {
			const error = scheduleError(schedule);
			if (error) {
				this.scheduleError = error;
				return false;
			}
		}
		this.doc = {
			...this.doc,
			pollSchedule: schedule
				? { ...schedule, days: [...new Set(schedule.days)].sort((a, b) => a - b) }
				: null
		};
		this.persist();
		return true;
	}

	exportJson(): string {
		return JSON.stringify(this.doc, null, 2);
	}

	importJson(text: string): boolean {
		this.importError = null;
		try {
			const parsed = parseDocument(JSON.parse(text) as unknown);
			if (!parsed) {
				this.importError = 'That file is not a dashboard export.';
				return false;
			}
			this.doc = parsed;
			this.persist();
			applyBranding(this.doc.branding);
			return true;
		} catch {
			this.importError = 'That file is not a dashboard export.';
			return false;
		}
	}

	private updatePageTiles(tiles: DashboardDocument['pages'][PageId]['tiles']) {
		this.doc = {
			...this.doc,
			pages: {
				...this.doc.pages,
				[this.pageId]: { ...this.page, tiles }
			}
		};
		this.persist();
	}

	private persist() {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(this.doc));
	}
}

function readStoredDocument(): DashboardDocument | null {
	const raw = localStorage.getItem(STORAGE_KEY);
	if (!raw) return null;
	try {
		return parseDocument(JSON.parse(raw) as unknown);
	} catch {
		return null;
	}
}

function readFileAsDataUrl(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result ?? ''));
		reader.onerror = () => reject(reader.error ?? new Error('Could not read logo'));
		reader.readAsDataURL(file);
	});
}

export const dashboard = new DashboardStore();
