# Dashboard viewport

## Purpose

Keeps classic and wallboard usable as a wall display on the 4K or large screen actually in use, including scaled CSS viewports.

## ADDED Requirements

### Requirement: Classic page fits the 4K display without page scroll

On a 4K display, including a scaled CSS viewport smaller than 3840×2160, the classic page SHALL show its header, filters, and all four zone sections without page scrolling.

#### Scenario: Classic board on a scaled 4K screen

- **WHEN** the classic page is open on a 4K display whose CSS viewport is 2560×1440 or 1920×1080
- **THEN** Network, Tickets & SLA, Security, and Business are all visible without scrolling the page

### Requirement: Wallboard fits the 4K display without page scroll

On a 4K display, including a scaled CSS viewport smaller than 3840×2160, the wallboard SHALL show its header and all four zone sections without page scrolling.

#### Scenario: Wallboard on a scaled 4K screen

- **WHEN** the wallboard is open on a 4K display whose CSS viewport is 2560×1440 or 1920×1080
- **THEN** all four zone sections are visible without scrolling the page
