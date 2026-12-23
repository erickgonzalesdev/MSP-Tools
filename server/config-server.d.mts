import type { IncomingMessage, ServerResponse } from 'node:http';

export function createConfigMiddleware(
	dir: string
): (req: IncomingMessage, res: ServerResponse, next?: () => void) => Promise<boolean>;
