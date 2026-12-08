# Device Management Web

A Next.js dashboard for reviewing device inventory and access activity. It brings device health, configuration forms, and searchable event history into one interface, with sample data available when an integration cannot be reached.

## What it shows

- **Device inventory:** online or offline status, last connection, version, and available CPU, RAM, and temperature readings.
- **Device details and editing:** inspect a record and edit configuration in the dashboard. Legacy records without stored brightness or volume are safe to open.
- **Access logs:** search, filter by device, status, or date range, and page through results.
- **APK upload UI:** the interface includes an upload workflow; the actual upload requires an authorized device environment and is not exercised by the tests.

## Run locally

Use Node.js 22.18+ and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Start with the device table, open a details or edit view, then switch to **Device Logs**. Treat fallback records as samples, not live fleet telemetry. Use only infrastructure you are authorized to access.

## Project map

| File | Role |
| --- | --- |
| [`dashboard.tsx`](dashboard.tsx) | Inventory, polling, and dashboard tabs |
| [Device table](src/components/DeviceTable.tsx) and [details dialog](src/components/DeviceDetailsModal.tsx) | Inventory and device metadata |
| [Edit dialog](src/components/DeviceEditModal.tsx) and [configuration defaults](src/lib/device-config.ts) | Editing and safe handling of incomplete legacy records |
| [Access log table](src/components/DeviceLogsTable.tsx) | Search, filters, and pagination |

## Verification and limits

```sh
npm run typecheck
npm test
npm run lint
npm run build
```

The [regression test](test/device-config.test.mjs) covers editing a legacy record without mutating its configuration. Type-checking and the test passed in local verification. The standard lint/build gate still flags two existing explicit-`any` annotations in the legacy API module; lint enforcement remains enabled. No live device, APK distribution, or deployment is verified by these checks.
