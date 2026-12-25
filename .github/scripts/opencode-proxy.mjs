import crypto from 'node:crypto';
import http from 'node:http';

// OpenCode Go requires an x-opencode-session header on chat requests, which
// OpenWiki's openai-compatible provider cannot set. Forward local requests with
// that header injected.
// shortcut: remove this proxy when OpenWiki supports custom headers.
const port = Number(process.env.OPENCODE_PROXY_PORT || 43123);
const upstream = 'https://opencode.ai/inference/go/openai/v1';
const session = process.env.OPENCODE_SESSION_ID || crypto.randomUUID();

http
	.createServer(async (req, res) => {
		try {
			if (req.method === 'GET' && req.url === '/health') {
				res.writeHead(200, { 'content-type': 'text/plain' });
				res.end('ok');
				return;
			}

			const chunks = [];
			for await (const chunk of req) chunks.push(chunk);
			const body = Buffer.concat(chunks);
			const path = (req.url || '/').replace(/^\/v1(?=\/|$)/, '');
			const label = `${req.method} ${path}`;
			const startedAt = Date.now();
			console.error(`[proxy] ${label} start`);
			const response = await fetch(`${upstream}${path}`, {
				method: req.method,
				headers: {
					authorization: req.headers.authorization || '',
					'content-type': req.headers['content-type'] || 'application/json',
					'x-opencode-session': session,
					'user-agent': 'openwiki/0.11.0'
				},
				body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body
			});
			const payload = Buffer.from(await response.arrayBuffer());
			console.error(`[proxy] ${label} -> ${response.status} ${Date.now() - startedAt}ms`);
			res.writeHead(response.status, {
				'content-type': response.headers.get('content-type') || 'application/json',
				'content-length': payload.length
			});
			res.end(payload);
		} catch (err) {
			console.error(`[proxy] request failed: ${err}`);
			res.writeHead(502, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ error: String(err) }));
		}
	})
	.listen(port, '127.0.0.1', () => console.log(`OpenCode proxy on ${port}`));
