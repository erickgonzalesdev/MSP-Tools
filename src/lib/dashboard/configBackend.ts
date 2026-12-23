import { invoke } from '@tauri-apps/api/core';

export interface LogoPayload {
	bytesBase64: string;
	contentType: string;
}

export interface ConfigBackend {
	readConfig(): Promise<string | null>;
	writeConfig(contents: string): Promise<void>;
	readRevision(): Promise<string>;
	readLogo(): Promise<LogoPayload | null>;
	writeLogo(logo: LogoPayload | null): Promise<void>;
}

export function isTauriRuntime(): boolean {
	return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function createConfigBackend(): ConfigBackend {
	return isTauriRuntime() ? tauriBackend : httpBackend;
}

const httpBackend: ConfigBackend = {
	async readConfig() {
		const response = await fetch('/api/config');
		if (response.status === 404) return null;
		if (!response.ok) throw new Error('Could not read dashboard.yaml');
		return response.text();
	},
	async writeConfig(contents) {
		const response = await fetch('/api/config', {
			method: 'PUT',
			headers: { 'Content-Type': 'text/yaml' },
			body: contents
		});
		if (!response.ok) {
			const message = await response.text();
			throw new Error(message || 'Could not save dashboard.yaml');
		}
	},
	async readRevision() {
		const response = await fetch('/api/config/revision');
		if (!response.ok) throw new Error('Could not read config revision');
		const body = (await response.json()) as { revision?: string };
		return body.revision ?? '';
	},
	async readLogo() {
		const response = await fetch('/api/logo');
		if (response.status === 404) return null;
		if (!response.ok) throw new Error('Could not read the logo');
		const buffer = await response.arrayBuffer();
		return {
			bytesBase64: bytesToBase64(new Uint8Array(buffer)),
			contentType: response.headers.get('Content-Type') || 'image/png'
		};
	},
	async writeLogo(logo) {
		if (!logo) {
			const response = await fetch('/api/logo', { method: 'DELETE' });
			if (!response.ok) throw new Error('Could not clear the logo');
			return;
		}
		const response = await fetch('/api/logo', {
			method: 'PUT',
			headers: { 'Content-Type': logo.contentType },
			body: new Blob([Uint8Array.from(base64ToBytes(logo.bytesBase64))], { type: logo.contentType })
		});
		if (!response.ok) throw new Error('Could not save the logo');
	}
};

const tauriBackend: ConfigBackend = {
	async readConfig() {
		return invoke<string | null>('config_read');
	},
	async writeConfig(contents) {
		await invoke('config_write', { contents });
	},
	async readRevision() {
		return invoke<string>('config_revision');
	},
	async readLogo() {
		return invoke<LogoPayload | null>('config_logo_read');
	},
	async writeLogo(logo) {
		await invoke('config_logo_write', { logo });
	}
};

export function bytesToBase64(bytes: Uint8Array): string {
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}

export function base64ToBytes(value: string): Uint8Array {
	const binary = atob(value);
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
	return bytes;
}

export function logoDataUrl(logo: LogoPayload): string {
	return `data:${logo.contentType};base64,${logo.bytesBase64}`;
}

export class MemoryConfigBackend implements ConfigBackend {
	yaml: string | null = null;
	logo: LogoPayload | null = null;
	revision = 0;

	async readConfig() {
		return this.yaml;
	}

	async writeConfig(contents: string) {
		this.yaml = contents;
		this.revision += 1;
	}

	async readRevision() {
		return String(this.revision);
	}

	async readLogo() {
		return this.logo;
	}

	async writeLogo(logo: LogoPayload | null) {
		this.logo = logo;
		this.revision += 1;
	}
}
