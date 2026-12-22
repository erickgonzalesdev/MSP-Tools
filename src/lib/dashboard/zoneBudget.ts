export interface TicketBudget {
	pressureCount: number;
	listLimit: number;
}

export interface SecurityBudget {
	showGauges: boolean;
	tenantRows: number;
	incidentLimit: number;
}

export interface NetworkBudget {
	clientLimit: number;
	deviceLimit: number;
}

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

export function rowsThatFit(
	room: number,
	reserved: number,
	pitch: number,
	min: number,
	max: number
): number {
	let count = clamp(Math.floor((room - reserved) / pitch), min, max);
	const leftover = room - reserved - count * pitch;
	if (count > min && leftover < 8) count -= 1;
	return count;
}

/** Named tickets first. The KPI row already repeats the pressure counts. */
export function fittedTicketBudget(
	room: number,
	barPitch: number,
	linePitch: number,
	showCharts: boolean,
	available: number
): TicketBudget {
	const cap = Math.max(1, Math.min(15, available || 15));
	const ticketsOnly = rowsThatFit(room, 14, linePitch, 1, cap);
	if (!showCharts) return { pressureCount: 0, listLimit: ticketsOnly };

	for (const pressureCount of [3, 2]) {
		const pressureBlock = 18 + pressureCount * barPitch;
		const listLimit = rowsThatFit(room, pressureBlock + 14, linePitch, 1, cap);
		if (listLimit >= 4) {
			return { pressureCount, listLimit };
		}
	}

	return { pressureCount: 0, listLimit: ticketsOnly };
}

/** Keep tenant bars, and spend leftover height on open incidents. */
export function fittedSecurityBudget(
	room: number,
	barPitch: number,
	linePitch: number,
	incidentCount: number
): SecurityBudget {
	const showGauges = room >= 210;
	const gaugeBlock = showGauges ? 68 : 0;
	const available = room - gaugeBlock - 10;
	const incidentCap = Math.min(8, incidentCount);
	const minIncidents = incidentCount <= 0 || available < 96 ? 0 : room >= 132 ? 2 : 1;
	const incidentLimit =
		incidentCap === 0
			? 0
			: clamp(
					Math.floor((Math.floor(available * 0.45) - 18) / linePitch),
					minIncidents,
					incidentCap
				);
	const incidentBlock = incidentLimit > 0 ? 18 + incidentLimit * linePitch : 0;
	const tenantRows = clamp(Math.floor((available - 18 - incidentBlock) / barPitch), 1, 12);
	return { showGauges, tenantRows, incidentLimit };
}

/** Client bars stay, and leftover height names the offline or warning devices. */
export function fittedNetworkBudget(
	room: number,
	barPitch: number,
	linePitch: number,
	deviceCount: number
): NetworkBudget {
	const deviceLimit =
		deviceCount <= 0
			? 0
			: room >= 420
				? 6
				: room >= 190
					? 3
					: room >= 150
						? 2
						: room >= 120
							? 1
							: 0;
	const deviceBlock = deviceLimit > 0 ? 20 + deviceLimit * linePitch : 0;
	const clientLimit = clamp(Math.floor((room - 18 - deviceBlock) / barPitch), 2, 16);
	return { clientLimit, deviceLimit };
}
