import assert from 'node:assert/strict'
import test from 'node:test'
import { getDeviceConfig } from '../src/lib/device-config.ts'

test('editing legacy devices initializes missing slider values without mutation', () => {
  assert.deepEqual(getDeviceConfig(undefined), { volume: 0, brightness: 0 })
  const original = { volume: 50, brightness: 30 }
  const edited = getDeviceConfig(original)
  assert.deepEqual(edited, original)
  edited.volume = 80
  assert.equal(original.volume, 50)
})
