export interface ScreenFit {
	fitted: boolean;
	width: number;
	height: number;
	kpiPx: number;
	titlePx: number;
	labelPx: number;
	rowPx: number;
	logoPx: number;
	listLimit: number;
	chartRows: number;
	sideRows: number;
	detailLimit: number;
	bodyPx: number;
	showCharts: boolean;
	compactCharts: boolean;
	shortRows: boolean;
	showDetails: boolean;
	stack: boolean;
}

export function usesFittedLayout(editing: boolean, panelOpen: boolean): boolean {
	return !editing && !panelOpen;
}

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

export function measureScreenFit(input: {
	innerWidth: number;
	innerHeight: number;
	editing: boolean;
	panelOpen: boolean;
	chromeHeight?: number;
}): ScreenFit {
	const width = Math.max(0, input.innerWidth);
	const height = Math.max(0, input.innerHeight);
	const fitted = usesFittedLayout(input.editing, input.panelOpen) && width > 0 && height > 0;
	const scale = clamp(height / 900, 0.92, 1.85);
	const kpiPx = Math.round(clamp(24 * scale, 22, 56));
	const titlePx = Math.round(clamp(22 * scale, 20, 48));
	const labelPx = Math.round(clamp(12 * scale, 11, 20));
	const rowPx = Math.round(clamp(14 * scale, 13, 28));
	const logoPx = height >= 1400 ? 112 : height >= 900 ? 96 : 64;
	const stack = width > 0 && width < 720;

	if (!fitted) {
		return {
			fitted: false,
			width,
			height,
			kpiPx: 20,
			titlePx: 18,
			labelPx: 12,
			rowPx: 14,
			logoPx: 64,
			listLimit: 8,
			chartRows: 5,
			sideRows: 6,
			detailLimit: 6,
			bodyPx: 480,
			showCharts: true,
			compactCharts: false,
			shortRows: false,
			showDetails: true,
			stack
		};
	}

	const chrome = input.chromeHeight ?? 176;
	const zoneHeight = Math.max(140, Math.floor((height - chrome) / (stack ? 4 : 2)) - 8);
	const kpiRow = Math.round(kpiPx + labelPx + 18);
	const bodyPx = Math.max(40, zoneHeight - 36 - kpiRow - 12);
	const chartRow = Math.max(20, rowPx + 10);
	const listRow = rowPx + 14;
	const showCharts = bodyPx >= 110 && width >= 720;
	const shortRows = bodyPx < 96;
	const chartRows = showCharts ? clamp(Math.floor((bodyPx * 0.42) / chartRow), 2, 5) : 1;
	const chartBlock = showCharts ? 20 + chartRows * chartRow : 0;
	const listLimit = shortRows ? 1 : clamp(Math.floor((bodyPx - chartBlock - 20) / listRow), 2, 10);
	const sideRows = clamp(Math.floor((bodyPx - 22) / chartRow), 2, 10);
	const showDetails = bodyPx >= 150;
	const detailLimit = showDetails
		? clamp(Math.floor((bodyPx - 120) / Math.max(22, rowPx + 10)), 2, 8)
		: 0;

	return {
		fitted: true,
		width,
		height,
		kpiPx,
		titlePx,
		labelPx,
		rowPx,
		logoPx,
		listLimit,
		chartRows,
		sideRows,
		detailLimit,
		bodyPx,
		showCharts,
		compactCharts: bodyPx < 210,
		shortRows,
		showDetails,
		stack
	};
}
