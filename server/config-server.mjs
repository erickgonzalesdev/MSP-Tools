import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { readConfig, readLogo, readRevision, writeConfig, writeLogo } from './config-store.mjs';
import { loadCalendar, loadMapSites, loadRss, loadWeather } from './remote-feeds.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const configDir = process.env.CONFIG_DIR || path.join(root, '..', 'noc-config');
const staticDir = process.env.STATIC_DIR || path.join(root, '..', 'dist');
const port = Number(process.env.PORT || 80);

/** @param {string} dir */
export function createConfigMiddleware(dir) {
	/**
	 * @param {import('node:http').IncomingMessage} req
	 * @param {import('node:http').ServerResponse} res
	 * @param {(() => void) | undefined} next
	 */
	return async function configMiddleware(req, res, next) {
		const url = new URL(req.url || '/', 'http://localhost');
		if (!url.pathname.startsWith('/api/')) {
			if (next) next();
			return false;
		}
		try {
			await handleApi(dir, req, res, url.pathname);
		} catch (error) {
			const status =
				error && typeof error === 'object' && 'status' in error && typeof error.status === 'number'
					? error.status
					: 500;
			res.statusCode = status;
			res.setHeader('Content-Type', 'text/plain; charset=utf-8');
			res.end(error instanceof Error ? error.message : 'Config request failed');
		}
		return true;
	};
}

/**
 * @param {string} dir
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {string} pathname
 */
async function handleApi(dir, req, res, pathname) {
	if (pathname === '/api/config' && req.method === 'GET') {
		const text = await readConfig(dir);
		if (text === null) {
			res.statusCode = 404;
			res.end('dashboard.yaml is missing');
			return;
		}
		res.setHeader('Content-Type', 'text/yaml; charset=utf-8');
		res.end(text);
		return;
	}
	if (pathname === '/api/config' && req.method === 'PUT') {
		const text = await readBody(req, 1_000_000);
		await writeConfig(dir, text.toString('utf8'));
		res.statusCode = 204;
		res.end();
		return;
	}
	if (pathname === '/api/config/revision' && req.method === 'GET') {
		res.setHeader('Content-Type', 'application/json');
		res.end(JSON.stringify({ revision: await readRevision(dir) }));
		return;
	}
	if (pathname === '/api/rss' && req.method === 'POST') {
		const body = JSON.parse((await readBody(req, 20_000)).toString('utf8') || '{}');
		const urls = Array.isArray(body.urls) ? body.urls.filter((url) => typeof url === 'string') : [];
		res.setHeader('Content-Type', 'application/json');
		res.end(JSON.stringify(await loadRss(urls)));
		return;
	}
	if (pathname === '/api/weather' && req.method === 'POST') {
		const body = JSON.parse((await readBody(req, 20_000)).toString('utf8') || '{}');
		const points = Array.isArray(body.points) ? body.points : [];
		res.setHeader('Content-Type', 'application/json');
		res.end(JSON.stringify(await loadWeather(points)));
		return;
	}
	if (pathname === '/api/map' && req.method === 'GET') {
		res.setHeader('Content-Type', 'application/json');
		res.end(JSON.stringify(await loadMapSites(dir)));
		return;
	}
	if (pathname === '/api/calendar' && req.method === 'GET') {
		const text = await readConfig(dir);
		const feeds = text ? parseYaml(text)?.feeds : null;
		const calendarIcs = typeof feeds?.calendarIcs === 'string' ? feeds.calendarIcs : '';
		res.setHeader('Content-Type', 'application/json');
		res.end(JSON.stringify(await loadCalendar(calendarIcs)));
		return;
	}
	if (pathname === '/api/logo' && req.method === 'GET') {
		const logo = await readLogo(dir);
		if (!logo) {
			res.statusCode = 404;
			res.end('logo is missing');
			return;
		}
		res.setHeader('Content-Type', logo.contentType);
		res.end(logo.bytes);
		return;
	}
	if (pathname === '/api/logo' && req.method === 'PUT') {
		const bytes = await readBody(req, 200_000);
		await writeLogo(dir, bytes);
		res.statusCode = 204;
		res.end();
		return;
	}
	if (pathname === '/api/logo' && req.method === 'DELETE') {
		await writeLogo(dir, null);
		res.statusCode = 204;
		res.end();
		return;
	}
	res.statusCode = 404;
	res.end('Not found');
}

/**
 * @param {import('node:http').IncomingMessage} req
 * @param {number} limit
 * @returns {Promise<Buffer>}
 */
function readBody(req, limit) {
	return new Promise((resolve, reject) => {
		/** @type {Buffer[]} */
		const chunks = [];
		let size = 0;
		req.on('data', (chunk) => {
			size += chunk.length;
			if (size > limit) {
				reject(Object.assign(new Error('Request body is too large.'), { status: 413 }));
				req.destroy();
				return;
			}
			chunks.push(chunk);
		});
		req.on('end', () => resolve(Buffer.concat(chunks)));
		req.on('error', reject);
	});
}

/**
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 */
async function serveStatic(req, res) {
	const url = new URL(req.url || '/', 'http://localhost');
	const relative = url.pathname === '/' ? '/index.html' : url.pathname;
	const file = path.normalize(path.join(staticDir, relative));
	if (!file.startsWith(staticDir)) {
		res.statusCode = 403;
		res.end('Forbidden');
		return;
	}
	try {
		const info = await stat(file);
		if (!info.isFile()) throw new Error('not a file');
		res.setHeader('Content-Type', contentType(file));
		createReadStream(file).pipe(res);
	} catch {
		const fallback = path.join(staticDir, 'index.html');
		res.setHeader('Content-Type', 'text/html; charset=utf-8');
		createReadStream(fallback).pipe(res);
	}
}

/** @param {string} file */
function contentType(file) {
	if (file.endsWith('.html')) return 'text/html; charset=utf-8';
	if (file.endsWith('.js')) return 'text/javascript; charset=utf-8';
	if (file.endsWith('.css')) return 'text/css; charset=utf-8';
	if (file.endsWith('.svg')) return 'image/svg+xml';
	if (file.endsWith('.png')) return 'image/png';
	if (file.endsWith('.woff2')) return 'font/woff2';
	if (file.endsWith('.json')) return 'application/json';
	return 'application/octet-stream';
}

const startedDirectly =
	process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (startedDirectly) {
	const middleware = createConfigMiddleware(configDir);
	const server = http.createServer((req, res) => {
		void middleware(req, res, () => {
			void serveStatic(req, res);
		});
	});
	server.listen(port, '0.0.0.0', () => {
		console.log(`Altec NOC listening on ${port}`);
	});
}
