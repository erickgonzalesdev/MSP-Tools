import { BOARD_IDS, type BoardChoice, type BoardId } from './types';

const BOARD_TITLES: Record<BoardId, string> = {
	main: 'Main',
	misc: 'Misc',
	area: 'Area',
	watch: 'Watch',
	calendar: 'Calendar'
};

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
		if (!isBoardId(row.id) || seen.has(row.id)) return null;
		if (typeof row.title !== 'string' || row.title.trim() === '') return null;
		if (typeof row.visible !== 'boolean') return null;
		seen.add(row.id);
		boards.push({ id: row.id, title: row.title.trim(), visible: row.visible });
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
