# Dashboard config

## Purpose

Keeps one Settings panel and one `dashboard.yaml` file in sync, so a form change, a raw YAML edit, and a file change all update the same wall configuration.

## ADDED Requirements

### Requirement: Settings panel holds the wall configuration

The dashboard SHALL provide one Settings panel for branding, schedule, rotation, feed URLs, and the other wall settings. The header SHALL open that panel instead of separate Branding and Schedule panels.

#### Scenario: Operator opens Settings

- **WHEN** the operator presses Settings
- **THEN** the panel shows branding, schedule, rotation, and feed URL controls

#### Scenario: Kiosk hides Settings

- **WHEN** the dashboard is in kiosk mode
- **THEN** the Settings panel is hidden

### Requirement: YAML is the saved wall configuration

The dashboard SHALL save the wall configuration in `dashboard.yaml`. The Settings form, Edit mode, and the raw YAML editor SHALL read and write that file. The dashboard SHALL NOT keep a separate browser copy as the saved wall.

#### Scenario: Form save updates the file

- **WHEN** the operator changes the rotation interval in Settings and saves
- **THEN** `dashboard.yaml` contains the new interval

#### Scenario: File edit updates the wall

- **WHEN** `dashboard.yaml` is changed on disk to a valid configuration
- **THEN** the wall and the Settings panel show that configuration

#### Scenario: Edit mode writes the file

- **WHEN** the operator hides a Misc tile in Edit mode
- **THEN** `dashboard.yaml` stores that tile as hidden

### Requirement: Settings panel can edit the YAML directly

The Settings panel SHALL include a raw YAML editor for `dashboard.yaml`.

#### Scenario: Valid YAML edit

- **WHEN** the operator saves valid YAML in the editor
- **THEN** the Settings form and the wall use that configuration

### Requirement: Invalid YAML is rejected

The dashboard SHALL reject invalid YAML or invalid settings, keep the last valid configuration on the wall, and show the error in Settings.

#### Scenario: Broken YAML edit

- **WHEN** the operator saves YAML that cannot be parsed
- **THEN** the wall keeps the last valid configuration and Settings shows the error

### Requirement: Windows app and Portainer write the same file

The Windows app SHALL read and write `dashboard.yaml` directly. The Portainer web deploy SHALL provide a config service that can read and save `dashboard.yaml`, and Docker Compose SHALL mount that file into the container.

#### Scenario: Windows Settings save

- **WHEN** the operator saves Settings in the Windows app
- **THEN** the app config `dashboard.yaml` contains the saved settings

#### Scenario: Portainer Settings save survives reload

- **WHEN** the operator saves Settings in the Portainer web app and reloads the page
- **THEN** the wall shows the saved settings from `dashboard.yaml`
