import {
	bytesToBase64,
	createConfigBackend,
	logoDataUrl,
	type ConfigBackend
} from '$lib/dashboard/configBackend';
import { parseYamlConfig, serializeYamlConfig } from '$lib/dashboard/configYaml';
import { defaultDocument, moveTile, parseDocument } from '$lib/dashboard/document';
import { browserTimeZone, scheduleError } from '$lib/dashboard/pollSchedule';
import { isBoardId, visibleBoards } from '$lib/dashboard/boards';
import { nextScreen, rotationDelayMs } from '$lib/dashboard/rotation';
import { applyBranding } from '$lib/dashboard/theme';
import {
	LOGO_FILE_NAME,
	MAX_LOGO_BYTES,
	STORAGE_KEY,
	type Branding,
	type DashboardDocument,
	type FeedSettings,
	type PollSchedule,
	type RotationSettings,
	type ScreenId
} from '$lib/dashboard/types';

class DashboardStore {
	doc = $state.raw<DashboardDocument>(defaultDocument());
	screen = $state<ScreenId>('main');
	editing = $state(false);
	settingsOpen = $state(false);
	logoError = $state<string | null>(null);
	configError = $state<string | null>(null);
	scheduleError = $state<string | null>(null);
	yamlText = $state('');
	ready = $state(false);

	page = $derived(this.screen === 'misc' ? this.doc.pages.misc : this.doc.pages.main);
	visibleTiles = $derived(this.page.tiles.filter((tile) => tile.visible));
	boardChoices = $derived(visibleBoards(this.doc.boards));
	boardTitle = $derived(this.doc.boards.find((board) => board.id === this.screen)?.title ?? 'Main');
	boardTimeZone = $derived(this.doc.pollSchedule?.timeZone || browserTimeZone());

	private backend: ConfigBackend = createConfigBackend();
	private revision = '';
	private watchTimer: ReturnType<typeof setInterval> | null = null;
	private rotationTimer: ReturnType<typeof setTimeout> | null = null;
	private writeChain: Promise<void> = Promise.resolve();
	private applying = false;

	useBackend(backend: ConfigBackend) {
		this.backend = backend;
	}

	async load() {
		this.configError = null;
		try {
			const existing = await this.backend.readConfig();
			if (existing === null) {
				const migrated = migrateStoredDocument();
				await this.applyDocument(migrated ?? defaultDocument(), true);
			} else {
				const parsed = parseYamlConfig(existing);
				if (!parsed.document) {
					this.configError = parsed.error;
					await this.applyDocument(defaultDocument(), false);
				} else {
					await this.applyDocument(parsed.document, false);
					this.yamlText = existing;
				}
			}
			this.revision = await this.backend.readRevision();
		} catch (error) {
			this.configError = error instanceof Error ? error.message : 'Could not load dashboard.yaml';
			await this.applyDocument(defaultDocument(), false);
		}
		this.ready = true;
		this.restartRotation();
	}

	startWatch() {
		if (this.watchTimer) return;
		this.watchTimer = setInterval(() => {
			void this.refreshFromDisk();
		}, 2000);
	}

	stopWatch() {
		if (this.watchTimer) clearInterval(this.watchTimer);
		this.watchTimer = null;
		this.clearRotation();
	}

	async refreshFromDisk() {
		if (this.applying) return;
		try {
			const revision = await this.backend.readRevision();
			if (revision === this.revision) return;
			const existing = await this.backend.readConfig();
			if (existing === null) return;
			const parsed = parseYamlConfig(existing);
			if (!parsed.document) {
				this.configError = parsed.error;
				return;
			}
			this.configError = null;
			await this.applyDocument(parsed.document, false);
			this.yamlText = existing;
			this.revision = revision;
			this.restartRotation();
		} catch (error) {
			this.configError = error instanceof Error ? error.message : 'Could not reload dashboard.yaml';
		}
	}

	setEditing(editing: boolean) {
		this.editing = editing;
	}

	showScreen(screen: ScreenId) {
		if (!isBoardId(screen)) return;
		const allowed = this.boardChoices.some((board) => board.id === screen);
		this.screen = allowed ? screen : (this.boardChoices[0]?.id ?? 'main');
		this.editing = false;
		this.restartRotation();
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
		applyBranding(this.doc.branding);
		void this.persist();
	}

	async setLogo(file: File | null) {
		this.logoError = null;
		if (!file) {
			await this.backend.writeLogo(null);
			this.setBranding({ logoDataUrl: null, logoFile: null });
			return;
		}
		if (file.size > MAX_LOGO_BYTES) {
			this.logoError = 'Logo must be 200 KB or smaller.';
			return;
		}
		const bytes = new Uint8Array(await file.arrayBuffer());
		const contentType = file.type || 'image/png';
		await this.backend.writeLogo({ bytesBase64: bytesToBase64(bytes), contentType });
		this.setBranding({
			logoFile: LOGO_FILE_NAME,
			logoDataUrl: logoDataUrl({ bytesBase64: bytesToBase64(bytes), contentType })
		});
	}

	setAlertMuted(alertMuted: boolean) {
		this.doc = { ...this.doc, alertMuted };
		void this.persist();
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
		void this.persist();
		return true;
	}

	setRotation(rotation: RotationSettings): boolean {
		this.configError = null;
		if (!Number.isFinite(rotation.seconds) || rotation.seconds <= 0) {
			this.configError = 'Rotation interval must be a positive number of seconds.';
			return false;
		}
		this.doc = {
			...this.doc,
			rotation: { enabled: rotation.enabled, seconds: rotation.seconds }
		};
		void this.persist();
		this.restartRotation();
		return true;
	}

	setBoards(boards: DashboardDocument['boards']): boolean {
		const parsed = parseDocument({ ...this.doc, boards });
		if (!parsed) {
			this.configError =
				'Boards must list known board ids, and at least one board must stay visible.';
			return false;
		}
		this.configError = null;
		this.doc = { ...this.doc, boards: parsed.boards };
		if (!parsed.boards.some((board) => board.id === this.screen && board.visible)) {
			this.screen = parsed.boards.find((board) => board.visible)?.id ?? 'main';
		}
		void this.persist();
		this.restartRotation();
		return true;
	}

	setFeeds(feeds: FeedSettings): boolean {
		const parsed = parseDocument({ ...this.doc, feeds });
		if (!parsed) {
			this.configError = 'Feed URLs must be empty or http(s) addresses.';
			return false;
		}
		if (feeds.rss.some((url) => url.trim() === '')) {
			this.configError = 'Feed URLs must be empty or http(s) addresses.';
			return false;
		}
		this.configError = null;
		this.doc = { ...this.doc, feeds: parsed.feeds };
		void this.persist();
		return true;
	}

	async saveYaml(text: string): Promise<boolean> {
		const parsed = parseYamlConfig(text);
		if (!parsed.document) {
			this.configError = parsed.error;
			return false;
		}
		this.configError = null;
		await this.backend.writeConfig(serializeYamlConfig(parsed.document));
		await this.applyDocument(parsed.document, false);
		this.yamlText = serializeYamlConfig(parsed.document);
		this.revision = await this.backend.readRevision();
		this.restartRotation();
		return true;
	}

	async flushWrites() {
		await this.writeChain;
	}

	private updatePageTiles(tiles: DashboardDocument['pages']['main']['tiles']) {
		this.doc = {
			...this.doc,
			pages: {
				...this.doc.pages,
				[this.screen]: { ...this.page, tiles }
			}
		};
		void this.persist();
	}

	private async applyDocument(document: DashboardDocument, persist: boolean) {
		const logo = document.branding.logoFile ? await this.backend.readLogo() : null;
		const next = {
			...document,
			branding: {
				...document.branding,
				logoDataUrl: logo ? logoDataUrl(logo) : document.branding.logoDataUrl
			}
		};
		if (next.branding.logoDataUrl && !next.branding.logoFile) {
			await this.storeMigratedLogo(next);
		}
		this.doc = next;
		this.yamlText = serializeYamlConfig(next);
		applyBranding(next.branding);
		if (persist) await this.persist();
	}

	private async storeMigratedLogo(document: DashboardDocument) {
		const dataUrl = document.branding.logoDataUrl;
		if (!dataUrl?.startsWith('data:')) return;
		const comma = dataUrl.indexOf(',');
		if (comma < 0) return;
		const contentType = dataUrl.slice(5, dataUrl.indexOf(';')) || 'image/png';
		const bytesBase64 = dataUrl.slice(comma + 1);
		await this.backend.writeLogo({ bytesBase64, contentType });
		document.branding.logoFile = LOGO_FILE_NAME;
	}

	private persist(): Promise<void> {
		this.writeChain = this.writeChain.then(async () => {
			this.applying = true;
			try {
				const yaml = serializeYamlConfig(this.doc);
				await this.backend.writeConfig(yaml);
				this.yamlText = yaml;
				this.revision = await this.backend.readRevision();
			} catch (error) {
				this.configError = error instanceof Error ? error.message : 'Could not save dashboard.yaml';
			} finally {
				this.applying = false;
			}
		});
		return this.writeChain;
	}

	private restartRotation() {
		this.clearRotation();
		const delay = rotationDelayMs(this.doc.rotation);
		if (delay === null) return;
		this.rotationTimer = setTimeout(() => {
			this.screen = nextScreen(this.screen, this.doc.boards);
			this.restartRotation();
		}, delay);
	}

	private clearRotation() {
		if (this.rotationTimer) clearTimeout(this.rotationTimer);
		this.rotationTimer = null;
	}
}

function migrateStoredDocument(): DashboardDocument | null {
	if (typeof localStorage === 'undefined') return null;
	const raw = localStorage.getItem(STORAGE_KEY);
	if (!raw) return null;
	try {
		return parseDocument(JSON.parse(raw) as unknown);
	} catch {
		return null;
	}
}

export const dashboard = new DashboardStore();

export async function flushDashboardWrites() {
	await dashboard.flushWrites();
}
