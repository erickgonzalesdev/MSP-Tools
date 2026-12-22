import type { SecurityIncident } from '$lib/types';

export interface AlertIncident {
	id: string;
	client: string;
	summary: string;
}

export class CriticalAlertTracker {
	private baselineReady = false;
	private seen = new Set<string>();

	reset() {
		this.baselineReady = false;
		this.seen = new Set();
	}

	observe(incidents: SecurityIncident[] | null): AlertIncident[] {
		if (!incidents) return [];
		if (!this.baselineReady) {
			for (const incident of incidents) this.seen.add(String(incident.id));
			this.baselineReady = true;
			return [];
		}

		const fresh: AlertIncident[] = [];
		for (const incident of incidents) {
			const id = String(incident.id);
			if (this.seen.has(id)) continue;
			this.seen.add(id);
			if (incident.severity?.toLowerCase() === 'critical') {
				fresh.push({
					id,
					client: incident.client,
					summary: incident.summary
				});
			}
		}
		return fresh;
	}
}

export async function playCriticalPing(): Promise<boolean> {
	const AudioContextClass = globalThis.AudioContext;
	if (!AudioContextClass) return false;
	try {
		const context = new AudioContextClass();
		if (context.state === 'suspended') await context.resume();
		const oscillator = context.createOscillator();
		const gain = context.createGain();
		oscillator.type = 'sine';
		oscillator.frequency.value = 880;
		gain.gain.value = 0.08;
		oscillator.connect(gain);
		gain.connect(context.destination);
		oscillator.start();
		oscillator.stop(context.currentTime + 0.18);
		await new Promise((resolve) => setTimeout(resolve, 200));
		await context.close();
		return true;
	} catch {
		return false;
	}
}

export function prefersReducedMotion(): boolean {
	return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
