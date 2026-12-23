import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { readConfig, writeConfig } from '../../../server/config-store.mjs';

const valid = `version: 1
branding:
  logo: null
pages:
  main:
    id: main
    title: NOC
    tiles:
      - id: zone-network
        title: Network
        kind: zone
        zone: network
        visible: true
`;

describe('config service store', () => {
	it('returns a valid put on the next get and leaves the file after an invalid put', async () => {
		const dir = await mkdtemp(path.join(tmpdir(), 'noc-config-'));
		await writeConfig(dir, valid);
		expect(await readConfig(dir)).toContain('zone-network');
		await expect(writeConfig(dir, 'rotation:\n  seconds: 0\n')).rejects.toThrow(
			/Rotation|document|parsed|valid/
		);
		expect(await readFile(path.join(dir, 'dashboard.yaml'), 'utf8')).toContain('zone-network');
	});
});
