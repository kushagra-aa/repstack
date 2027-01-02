# Settings Module

## Privacy & Security

Settings opens a read-only privacy screen describing local storage, account-free use and offline features. Android system backup is enabled and may include app data according to device backup settings. User-initiated exports can leave the device through sharing or saving.

The Encrypted Backups shortcut opens Vault backup creation with password protection enabled. Passwords are required to create and restore encrypted backups and cannot be recovered. App Lock remains deferred.

## Purpose

Store local preferences for workout logging and progress.

## Status

P1 settings are implemented and included in JSON exports.

## Preferences

- Workout reminders default to off. Select one or more weekdays and a local time, defaulting to Monday, Wednesday and Friday at 18:00. Enabling requests notification permission. Android may delay delivery due to power management. Reminders are scheduled locally and work offline.
- Appearance defaults to Dark. Light uses the cool concrete palette and System follows the device appearance. Changes apply immediately.
- Handedness defaults to right. Accessibility previews let users apply left or right controls for active workouts and the optional keypad. Navigation remains unchanged.
- Reduced Motion defaults to off. Enabling it suppresses navigation and modal transitions. Android system reduced motion is always respected.
- Numeric input defaults to the system keyboard. The optional custom keypad applies to active workout weights and repetitions. Changes are saved as entered, and Done closes the keypad.
- Workout weight display uses kg or lb. SQLite and portable workout weights remain in kg.
- Weekly workout target ranges from 1 to 7 and defaults to 3.
- Previous-set prefilling defaults to on. Previous performance remains visible when prefilling is off.
- Haptic feedback on set completion defaults to on. Haptic availability depends on the device.

Settings are stored locally. Merge retains local settings. Replacement restores settings when supplied.

Reminder schedules are reconciled on startup, foreground return and preference changes. Disabling reminders cancels RepStack workout reminder schedules. If permission is denied, enable it in device settings before scheduling.
