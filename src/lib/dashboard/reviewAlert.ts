import type { GoogleReview } from './feeds';

export class ReviewAlertTracker {
	private baselineReady = false;
	private seen = new Set<string>();

	reset() {
		this.baselineReady = false;
		this.seen = new Set();
	}

	observe(reviews: GoogleReview[] | null): GoogleReview[] {
		if (!reviews) return [];
		if (!this.baselineReady) {
			for (const review of reviews) this.seen.add(review.id);
			this.baselineReady = true;
			return [];
		}

		const fresh: GoogleReview[] = [];
		for (const review of reviews) {
			if (this.seen.has(review.id)) continue;
			this.seen.add(review.id);
			fresh.push(review);
		}
		return fresh;
	}
}
