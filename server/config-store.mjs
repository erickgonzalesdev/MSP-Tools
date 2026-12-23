import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';

export const CONFIG_FILE = 'dashboard.yaml';
export const LOGO_FILE = 'logo.png';
export const MAX_LOGO_BYTES = 200_000;

/** @param {string} text */
export function validateConfigYaml(text) {
	/** @type {unknown} */
	let parsed;
	try {
		parsed = parseYaml(text);
	} catch {
		return 'The YAML file could not be parsed.';
	}
	const raw = asRecord(parsed);
	if (!raw) return 'The configuration is not a dashboard document.';
	if (raw.version !== 1 || !asRecord(raw.branding)) {
		return 'The configuration is not a valid dashboard document.';
	}
	const pages = asRecord(raw.pages);
	const hasMain = Boolean(pages && (pages.main || pages.classic || pages.wallboard));
	const hasLegacyPage = Boolean(asRecord(raw.page));
	if (!hasMain && !hasLegacyPage) return 'The configuration is not a valid dashboard document.';
	const rotation = asRecord(raw.rotation);
	if (raw.rotation !== undefined && raw.rotation !== null) {
		const seconds = rotation?.seconds;
		if (
			seconds !== undefined &&
			(typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0)
		) {
			return 'Rotation interval must be a positive number of seconds.';
		}
	}
	const feeds = asRecord(raw.feeds);
	if (raw.feeds !== undefined && raw.feeds !== null) {
		for (const key of ['closedToday', 'reviews', 'calendarIcs']) {
			const value = feeds?.[key];
			if (value === undefined || value === '') continue;
			if (typeof value !== 'string' || !isHttpUrl(value)) {
				return 'Feed URLs must be empty or http(s) addresses.';
			}
		}
		if (feeds?.rss !== undefined) {
			if (
				!Array.isArray(feeds.rss) ||
				feeds.rss.some((url) => typeof url !== 'string' || !isHttpUrl(url))
			) {
				return 'Feed URLs must be empty or http(s) addresses.';
			}
		}
	}
	return null;
}

/** @param {string} dir */
export async function readConfig(dir) {
	try {
		return await readFile(path.join(dir, CONFIG_FILE), 'utf8');
	} catch (error) {
		if (isMissing(error)) return null;
		throw error;
	}
}

/**
 * @param {string} dir
 * @param {string} text
 */
export async function writeConfig(dir, text) {
	const error = validateConfigYaml(text);
	if (error) {
		throw Object.assign(new Error(error), { status: 400 });
	}
	await mkdir(dir, { recursive: true });
	await writeFile(path.join(dir, CONFIG_FILE), text, 'utf8');
}

/** @param {string} dir */
export async function readRevision(dir) {
	const configStamp = await stamp(path.join(dir, CONFIG_FILE));
	const logoStamp = await stamp(path.join(dir, LOGO_FILE));
	return `${configStamp}:${logoStamp}`;
}

/** @param {string} dir */
export async function readLogo(dir) {
	try {
		const bytes = await readFile(path.join(dir, LOGO_FILE));
		return { bytes, contentType: 'image/png' };
	} catch (error) {
		if (isMissing(error)) return null;
		throw error;
	}
}

/**
 * @param {string} dir
 * @param {Uint8Array | null} bytes
 */
export async function writeLogo(dir, bytes) {
	if (!bytes) {
		await rm(path.join(dir, LOGO_FILE), { force: true });
		return;
	}
	if (bytes.byteLength > MAX_LOGO_BYTES) {
		throw Object.assign(new Error('Logo must be 200 KB or smaller.'), { status: 400 });
	}
	await mkdir(dir, { recursive: true });
	await writeFile(path.join(dir, LOGO_FILE), bytes);
}

/** @param {string} file */
async function stamp(file) {
	try {
		const info = await stat(file);
		return `${info.mtimeMs}:${info.size}`;
	} catch (error) {
		if (isMissing(error)) return 'missing';
		throw error;
	}
}

/** @param {unknown} value */
function asRecord(value) {
	if (!value || typeof value !== 'object') return null;
	return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} error */
function isMissing(error) {
	return Boolean(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT');
}

/** @param {string} value */
function isHttpUrl(value) {
	try {
		const url = new URL(value);
		return url.protocol === 'http:' || url.protocol === 'https:';
	} catch {
		return false;
	}
}
