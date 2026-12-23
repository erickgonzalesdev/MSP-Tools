# Dashboard reviews

## Purpose

Shows the Google reviews feed on Misc when that feed is connected, and celebrates a newly seen review on the screen already showing.

## ADDED Requirements

### Requirement: Reviews feed can be connected later

The dashboard SHALL read reviews from the saved reviews feed URL. Each review SHALL include an id, author, star rating, text, and created time. When the reviews URL is empty, the reviews widget SHALL say the feed is not connected and SHALL NOT show sample reviews.

#### Scenario: URL not set yet

- **WHEN** Misc is showing and no reviews feed URL is saved
- **THEN** the reviews widget says the feed is not connected

#### Scenario: Connected feed has a review

- **WHEN** the reviews URL is saved and the feed returns a review
- **THEN** Misc shows that review's author, stars, text, and time

#### Scenario: Connected feed is empty

- **WHEN** the reviews URL is saved and the feed returns no reviews
- **THEN** the reviews widget says there are no reviews yet

### Requirement: First reviews poll stays silent

The dashboard SHALL record the review ids returned by the first successful reviews poll and SHALL NOT celebrate those reviews.

#### Scenario: Reload with reviews already present

- **WHEN** the dashboard loads and the first successful reviews poll returns existing reviews
- **THEN** Misc can show those reviews and the wall does not celebrate

### Requirement: New review celebrates on the current screen

After the first successful reviews poll, the dashboard SHALL celebrate a review whose id was not seen before. The celebration SHALL appear on the screen already showing and SHALL clear after about 6 seconds. A review id SHALL celebrate once.

#### Scenario: New review while the main board is showing

- **WHEN** a later reviews poll returns a review id that was not seen before and the main board is showing
- **THEN** the main board stays on screen and the wall celebrates that review for about 6 seconds

#### Scenario: Same review on a later poll

- **WHEN** a later reviews poll still includes a review that already celebrated
- **THEN** the wall does not celebrate that review again

### Requirement: Critical alert holds the review celebration

If the critical incident banner is visible when a new review arrives, the dashboard SHALL hold the review celebration until that banner finishes.

#### Scenario: Review arrives during a critical alert

- **WHEN** a new review arrives while the critical incident banner is visible
- **THEN** the review celebration starts only after that banner finishes

### Requirement: Reduced motion skips confetti

When the display prefers reduced motion, the dashboard SHALL skip confetti and SHALL still show the review notice for the same short time.

#### Scenario: Reduced motion review notice

- **WHEN** the display prefers reduced motion and a new review arrives
- **THEN** the wall shows the review notice and does not play confetti
