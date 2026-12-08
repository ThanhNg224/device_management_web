# Device Management Web

Use Node.js 22.18 or newer for local verification (including TypeScript tests).

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

The test covers editing a legacy device record with no stored slider configuration.
It does not contact a device server.
The existing API module and rewrite/deployment configuration are unchanged.
The full lint/build gate still reports two known explicit-any errors in the unchanged legacy API module.
