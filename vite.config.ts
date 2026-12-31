/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { svelteTesting } from '@testing-library/svelte/vite';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'path';
import { defineConfig, type ViteDevServer } from 'vite';
import { createConfigMiddleware } from './server/config-server.mjs';

const host = process.env.TAURI_DEV_HOST;
const configDir = path.resolve('./noc-config');

function canUseCacheDir(dir: string): boolean {
	try {
		fs.mkdirSync(dir, { recursive: true });
		const probe = path.join(dir, `.write-probe-${process.pid}`);
		fs.writeFileSync(probe, 'ok');
		fs.rmSync(probe, { force: true });
		const metadata = path.join(dir, '_svelte_metadata.json');
		if (fs.existsSync(metadata)) {
			const handle = fs.openSync(metadata, 'r+');
			fs.closeSync(handle);
		}
		return true;
	} catch {
		return false;
	}
}

function resolveViteCacheDir(): string {
	const preferred = path.resolve('node_modules/.vite');
	if (canUseCacheDir(preferred)) return preferred;
	const fallback = path.join(os.tmpdir(), 'altec-noc-vite');
	fs.mkdirSync(fallback, { recursive: true });
	return fallback;
}

function nocConfigPlugin() {
	return {
		name: 'noc-config',
		configureServer(server: ViteDevServer) {
			server.middlewares.use(createConfigMiddleware(configDir));
		}
	};
}

function keepDevServerAlive() {
	return {
		name: 'keep-dev-server-alive',
		configureServer(server: ViteDevServer) {
			server.watcher.on('error', (error: Error) => {
				server.config.logger.warn(`File watcher error: ${error.message}`);
			});
		}
	};
}

export default defineConfig({
	cacheDir: resolveViteCacheDir(),
	plugins: [
		nocConfigPlugin(),
		keepDevServerAlive(),
		svelte({ compilerOptions: { runes: true } }),
		tailwindcss(),
		svelteTesting()
	],
	resolve: {
		alias: {
			$lib: path.resolve('./src/lib')
		},
		conditions: ['browser']
	},
	server: {
		port: 1420,
		strictPort: true,
		host: host || false,
		hmr: host ? { protocol: 'ws', host, port: 1421 } : undefined,
		watch: {
			ignored: ['**/src-tauri/**', '**/target/**']
		}
	},
	envPrefix: ['VITE_', 'TAURI_ENV_*'],
	build: {
		target: process.env.TAURI_ENV_PLATFORM == 'windows' ? 'chrome105' : 'safari13',
		minify: !process.env.TAURI_ENV_DEBUG ? 'oxc' : false,
		sourcemap: !!process.env.TAURI_ENV_DEBUG
	},
	test: {
		globals: true,
		environment: 'jsdom',
		setupFiles: ['./src/tests/setup.ts'],
		include: ['src/tests/**/*.test.ts'],
		css: false,
		testTimeout: 30000
	}
});
