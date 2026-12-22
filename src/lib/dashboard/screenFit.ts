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
	showCharts: boolean;
	compactCharts: boolean;
	shortRows: boolean;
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
			chartRows: 4,
			showCharts: true,
			compactCharts: false,
			shortRows: false,
			stack: width > 0 && width < 720
		};
	}

	return {
		fitted: true,
		width,
		height,
		kpiPx,
		titlePx,
		labelPx,
		rowPx,
		logoPx,
		listLimit: height >= 1400 ? 3 : height >= 1100 ? 2 : 1,
		chartRows: height >= 1400 ? 4 : height >= 1100 ? 3 : height >= 900 ? 2 : 1,
		showCharts: height >= 900 && width >= 720,
		compactCharts: height < 1000,
		shortRows: height < 1200,
		stack: width < 720
	};
}
