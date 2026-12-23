/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { svelteTesting } from '@testing-library/svelte/vite';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { defineConfig, type ViteDevServer } from 'vite';
import { createConfigMiddleware } from './server/config-server.mjs';

const host = process.env.TAURI_DEV_HOST;
const configDir = path.resolve('./noc-config');

function nocConfigPlugin() {
	return {
		name: 'noc-config',
		configureServer(server: ViteDevServer) {
			server.middlewares.use(createConfigMiddleware(configDir));
		}
	};
}

export default defineConfig({
	plugins: [
		nocConfigPlugin(),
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
			ignored: ['**/src-tauri/**']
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
