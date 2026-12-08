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

### Optional live integrations
Copy [`.env.example`](.env.example) to `.env.local` and set only the authorized full HTTP(S) URLs you need.

| Variable | Purpose |
| --- | --- |
| `DEVICE_LIST_URL` | Server-side destination for the same-origin inventory rewrite. Unset or unavailable: the table uses sample inventory. |
| `NEXT_PUBLIC_DEVICE_LOGS_URL` | Browser-accessible event feed. Unset or unavailable: sample logs. |
| `NEXT_PUBLIC_DEVICE_UPLOAD_URL` | Browser-accessible upload endpoint. Unset: upload stops before sending a file. |

The `NEXT_PUBLIC_` URLs are visible in the browser and must not contain credentials, secrets, or private infrastructure addresses. The device service must independently authorize requests and permit the dashboard origin via CORS for browser-facing integrations. Restart local development after configuration changes; existing deployments must configure these variables and rebuild before expecting live behavior. No live endpoint is configured by default.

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

Offline tests cover legacy editing, log filtering, pagination, and normalization of synthetic API responses. The full verification gate includes lint and the production build. No live device, APK distribution, or deployment is verified by these checks.
