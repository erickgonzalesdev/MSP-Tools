import { describe, expect, it } from 'vitest';
import {
	fittedNetworkBudget,
	fittedSecurityBudget,
	fittedTicketBudget,
	rowsThatFit
} from '$lib/dashboard/zoneBudget';

describe('fitted zone budgets', () => {
	it('shows named tickets instead of a pressure chart that would leave only two rows', () => {
		const budget = fittedTicketBudget(207, 25, 34, true, 15);
		expect(budget.pressureCount).toBe(0);
		expect(budget.listLimit).toBeGreaterThanOrEqual(5);
	});

	it('keeps a short pressure chart when four or more tickets still fit', () => {
		const budget = fittedTicketBudget(320, 25, 34, true, 15);
		expect(budget.pressureCount).toBeGreaterThanOrEqual(2);
		expect(budget.listLimit).toBeGreaterThanOrEqual(4);
	});

	it('reserves incident rows on a short security body', () => {
		const budget = fittedSecurityBudget(160, 25, 30, 24);
		expect(budget.incidentLimit).toBeGreaterThanOrEqual(2);
		expect(budget.tenantRows).toBeGreaterThanOrEqual(1);
	});

	it('uses a tall security body for more tenant and incident rows', () => {
		const budget = fittedSecurityBudget(520, 36, 40, 24);
		expect(budget.showGauges).toBe(true);
		expect(budget.incidentLimit).toBeGreaterThanOrEqual(4);
		expect(budget.tenantRows).toBeGreaterThanOrEqual(4);
	});

	it('counts the rows that fit in the remaining height', () => {
		expect(rowsThatFit(100, 10, 30, 1, 8)).toBe(2);
	});

	it('names offline devices under the client bars when the network body has room', () => {
		const budget = fittedNetworkBudget(207, 25, 30, 37);
		expect(budget.deviceLimit).toBeGreaterThanOrEqual(2);
		expect(budget.clientLimit).toBeGreaterThanOrEqual(2);
	});
});
