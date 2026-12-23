import { BOARD_IDS, type BoardChoice, type BoardId } from './types';

const BOARD_TITLES: Record<BoardId, string> = {
	main: 'Main',
	misc: 'Misc',
	map: 'Map',
	feeds: 'Feeds',
	calendar: 'Calendar'
};

const LEGACY_BOARD_IDS: Record<string, BoardId> = {
	area: 'map',
	watch: 'feeds'
};

const LEGACY_BOARD_TITLES: Record<string, string> = {
	Area: 'Map',
	Watch: 'Feeds'
};

function canonicalBoardId(value: unknown): BoardId | null {
	if (isBoardId(value)) return value;
	if (typeof value === 'string' && value in LEGACY_BOARD_IDS) return LEGACY_BOARD_IDS[value];
	return null;
}

export function defaultBoards(): BoardChoice[] {
	return BOARD_IDS.map((id) => ({ id, title: BOARD_TITLES[id], visible: true }));
}

export function isBoardId(value: unknown): value is BoardId {
	return typeof value === 'string' && BOARD_IDS.includes(value as BoardId);
}

export function parseBoards(value: unknown): BoardChoice[] | null {
	if (value === undefined || value === null) return defaultBoards();
	if (!Array.isArray(value)) return null;
	const boards: BoardChoice[] = [];
	const seen = new Set<BoardId>();
	for (const item of value) {
		if (!item || typeof item !== 'object') return null;
		const row = item as Partial<BoardChoice>;
		const id = canonicalBoardId(row.id);
		if (!id || seen.has(id)) return null;
		if (typeof row.title !== 'string' || row.title.trim() === '') return null;
		if (typeof row.visible !== 'boolean') return null;
		seen.add(id);
		const title = row.title.trim();
		boards.push({
			id,
			title: LEGACY_BOARD_TITLES[title] ?? title,
			visible: row.visible
		});
	}
	for (const fallback of defaultBoards()) {
		if (!seen.has(fallback.id)) boards.push(fallback);
	}
	return boards.some((board) => board.visible) ? boards : null;
}

export function visibleBoards(boards: BoardChoice[]): BoardChoice[] {
	const visible = boards.filter((board) => board.visible);
	return visible.length > 0 ? visible : defaultBoards();
}
