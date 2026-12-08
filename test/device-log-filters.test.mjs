import assert from 'node:assert/strict'
import test from 'node:test'
import { EMPTY_DEVICE_LOG_FILTERS, filterDeviceLogs, getLogPageWindow, validateLogFilters } from '../src/lib/device-log-filters.ts'

const logs = [
  { deviceCode: 'A-1', accessType: '0', time: '2026-01-31T23:45:00-05:00', fullName: 'Sample A', note: 'manual review', result: 'Valid' },
  { deviceCode: 'B-2', accessType: '1', time: '2026-02-01 09:30:00', fullName: 'Sample B', note: 'automatic', result: 'Invalid' },
  { deviceCode: 'A-1', accessType: '0', time: 'Unknown', fullName: 'Sample C', note: 'manual review', result: 'Valid' },
]

test('date range matches displayed calendar dates without shifting timezone or throwing', () => {
  const monthEnd = { ...EMPTY_DEVICE_LOG_FILTERS, fromDate: '2026-01-31', toDate: '2026-01-31' }
  assert.deepEqual(filterDeviceLogs(logs, monthEnd), [logs[0]])
  assert.deepEqual(filterDeviceLogs(logs, EMPTY_DEVICE_LOG_FILTERS), logs)
});

test('combined filters normalize search text and preserve unknown dates without a date filter', () => {
  const filters = { ...EMPTY_DEVICE_LOG_FILTERS, deviceCode: 'A-1', accessType: '0', searchTerm: '  MANUAL ' }
  assert.deepEqual(filterDeviceLogs(logs, filters), [logs[0], logs[2]])
  assert.equal(validateLogFilters({ ...filters, fromDate: '2026-02-02', toDate: '2026-02-01' }), 'The end date must be on or after the start date.')
  assert.equal(validateLogFilters({ ...filters, fromDate: '2026-02-30' }), 'Enter valid calendar dates.')
});

test('pagination keeps the active middle page visible and includes the endpoints', () => {
  assert.deepEqual(getLogPageWindow(20, 9), [1, 'gap', 8, 9, 10, 'gap', 20])
  assert.deepEqual(getLogPageWindow(20, 20), [1, 'gap', 17, 18, 19, 20])
  assert.deepEqual(getLogPageWindow(4, 4), [1, 2, 3, 4])
});
