import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const baseUrl = process.env.OPENAI_COMPATIBLE_BASE_URL;
const apiKey = process.env.OPENAI_COMPATIBLE_API_KEY;
const model = process.env.OPENWIKI_MODEL_ID || 'deepseek-v4.1-flash';

if (!baseUrl || !apiKey) {
	console.error('OPENAI_COMPATIBLE_BASE_URL and OPENAI_COMPATIBLE_API_KEY are required');
	process.exit(1);
}

const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const stripFrontmatter = (text) => text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');

function listMarkdown(dir) {
	const files = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) files.push(...listMarkdown(full));
		else if (entry.name.endsWith('.md'))
			files.push(path.relative(root, full).split(path.sep).join('/'));
	}
	return files.sort();
}

const wikiLinks = listMarkdown(path.join(root, 'openwiki')).filter(
	(rel) => rel === 'openwiki/index.md' || path.posix.basename(rel) !== 'index.md'
);

const sourceFiles = [
	...wikiLinks,
	'src/tests/README.md',
	'openspec/README.md',
	'openspec/changes/README.md',
	'.github/workflows/test-build.yml',
	'.github/workflows/release.yml',
	'.github/workflows/openwiki-update.yml',
	'package.json',
	'src-tauri/tauri.conf.json',
	'Dockerfile',
	'docker-compose.yml',
	'openspec/config.yaml'
];
const sources = sourceFiles
	.map((rel) => {
		let content = read(rel);
		if (rel.endsWith('.md')) content = stripFrontmatter(content);
		return `### ${rel}\n\n${content.trim()}`;
	})
	.join('\n\n');

const currentReadme = read('README.md');
const requiredLinks = wikiLinks.map((rel) => `- ${rel}`).join('\n');

const systemPrompt = `You maintain the root README.md for the Altec Network Operations Center repository.

Update it so it is an accurate, concise orientation to the repository's current state.
Return only the complete README Markdown, starting with "# Altec Network Operations Center". Do not wrap the entire response in a code fence and do not add commentary.

Rules:
- Base every claim on the provided current README, OpenWiki pages, component READMEs, workflows, and project config. Do not invent commands, routes, versions, or features.
- Describe the project as a custom MSP NOC dashboard built on the tauri2-svelte5-shadcn template, with a Tauri 2 desktop app (Windows installable primary target) and a Svelte web app served by the Node config service under server/ for Docker/Portainer.
- Explain the main parts: the Svelte 5 frontend and its dashboard/board configuration, the Node config service and remote feed endpoints, the Tauri 2 Rust shell and desktop commands, and the OpenSpec change process under openspec/.
- Include the real quick-start commands and ports from package.json, the README, and the deployment files: npm install or npm ci, npm run dev (Vite on port 1420), npm run dev:windows, npm run tauri dev, npm run tauri build, and docker compose up -d --build with the web app on http://localhost:8080. Do not invent commands.
- State the real toolchains and deployment facts: Node 22 in the Docker image, Node 24 in the CI workflows, Rust stable with the Cargo rust-version from src-tauri/Cargo.toml, Windows MSVC build tools installed by scripts/setup-windows.ps1, Docker Compose mount ./noc-config to /config for dashboard.yaml and logo.png, and the environment variables documented by the config service.
- Describe the feed and integration configuration accurately from the source: the NOC zones and Misc screen; feeds.closedToday, feeds.reviews, feeds.rss, and feeds.calendarIcs; and HALO_BASE_URL, HALO_CLIENT_ID, HALO_CLIENT_SECRET for Halo-backed map and calendar data.
- Mention that the Tauri window title is Altec Network Operations Center and that vMAJOR.MINOR.PATCH tags run .github/workflows/release.yml to validate version metadata, build macOS/Ubuntu/Windows assets, and publish the draft release with the Windows NSIS and MSI installers.
- Include a Documentation section that links to the OpenWiki home page openwiki/index.md and every required OpenWiki article as relative Markdown links, each exactly once. Also link src/tests/README.md and openspec/README.md when present.
- Mention that OpenWiki and README updates run automatically via .github/workflows/openwiki-update.yml: pushes to main outside generated-doc paths, a daily 08:00 UTC schedule, and manual dispatch. It opens or updates a PR on branch openwiki/update and does not auto-merge, uses the OpenCode Go proxy with the OPENCODE_API_KEY repository secret, and preserves partial documentation progress before failing the job if the docs step failed.
- Explain documentation ownership: OpenWiki pages are generated from the repository, AGENTS.md contains just-in-time wiki guidance, and README.md is synchronized by .github/scripts/update-readme.mjs. Do not present generated pages as hand-edited documentation.
- Keep the template origin note that the project is forked from https://github.com/alysonhower/tauri2-svelte5-shadcn and note the MIT license.
- If the current README is already accurate, return it unchanged.

Required OpenWiki links (include every path exactly once as a relative Markdown link):
${requiredLinks}`;

const userPrompt = `Current README.md:\n\n${currentReadme.trim()}\n\nRepository sources:\n\n${sources}`;

let response;
try {
	response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
		method: 'POST',
		headers: {
			authorization: `Bearer ${apiKey}`,
			'content-type': 'application/json'
		},
		body: JSON.stringify({
			model,
			messages: [
				{ role: 'system', content: systemPrompt },
				{ role: 'user', content: userPrompt }
			],
			temperature: 0.1,
			stream: false
		})
	});
} catch (error) {
	console.error('README update request failed:', error instanceof Error ? error.message : error);
	process.exit(1);
}

if (!response.ok) {
	console.error(`README update request failed: ${response.status} ${await response.text()}`);
	process.exit(1);
}

const data = await response.json();
let next = data.choices?.[0]?.message?.content;
if (typeof next !== 'string' || !next.trim()) {
	console.error('README update request returned no content');
	process.exit(1);
}

next = next
	.trim()
	.replace(/^```(?:markdown|md)?\r?\n/, '')
	.replace(/\r?\n```$/, '')
	.trim();

const errors = [];
if (!next.startsWith('# Altec Network Operations Center'))
	errors.push("README must start with '# Altec Network Operations Center'");

const linkCounts = new Map();
for (const match of next.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
	let target = match[1].trim();
	if (/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(target)) continue;
	target = target.split('#')[0].split('?')[0];
	if (!target) continue;
	const resolved = path.posix.normalize(target.replace(/^\.\//, ''));
	linkCounts.set(resolved, (linkCounts.get(resolved) || 0) + 1);
	if (!fs.existsSync(path.join(root, resolved))) {
		errors.push(`broken relative link: ${target}`);
	}
}
for (const rel of wikiLinks) {
	const count = linkCounts.get(rel) || 0;
	if (count === 0) errors.push(`missing OpenWiki link: ${rel}`);
	else if (count > 1) errors.push(`duplicate OpenWiki link (${count}x): ${rel}`);
}

if (errors.length) {
	console.error(errors.join('\n'));
	process.exit(1);
}

next += '\n';
if (next === currentReadme) {
	console.log('README.md up to date');
} else {
	fs.writeFileSync(path.join(root, 'README.md'), next);
	console.log('README.md updated');
}
