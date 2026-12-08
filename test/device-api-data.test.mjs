import test from "node:test"
import assert from "node:assert/strict"
import { endpoint, normalizeDevices, normalizeLogs, readApkUrl } from "../src/lib/device-api-data.ts"

test("optional endpoints fail closed and allow only HTTP(S) without URL credentials", () => {
  assert.equal(endpoint(undefined), undefined)
  assert.equal(endpoint(""), undefined)
  assert.equal(endpoint("javascript:alert(1)"), undefined)
  assert.equal(endpoint("https://name:password@example.invalid/api"), undefined)
  assert.equal(endpoint(" https://example.invalid/api "), "https://example.invalid/api")
})

test("inventory normalizes legacy wrappers, safe defaults, and invalid rows", () => {
  for (const wrap of [rows => rows, devices => ({ devices }), data => ({ data })]) {
    const [device] = normalizeDevices(wrap([null, {}, { deviceCode: "DEMO", status: 1, lastPerformance: { cpu: 1.236, ram: "12", temp: {} } }]))
    assert.equal(device.status, "Online")
    assert.equal(device.deviceName, "DEMO")
    assert.deepEqual(device.lastPerformance, { cpu: 1.24, ram: 12, temp: 0 })
  }
  assert.throws(() => normalizeDevices({}), /Invalid device response/)
})

test("logs sort valid times ahead of unknown dates and show zero similarity", () => {
  const logs = normalizeLogs([{ serial: "OLD" }, null, { serial: "NEW", accessTime: "2025-01-01", scoreMatch: 0, accessType: 2 }])
  assert.deepEqual(logs.map(log => log.deviceCode), ["NEW", "OLD"])
  assert.equal(logs[0].accessType, "2")
  assert.equal(logs[0].similarity, "0.00%")
  assert.equal(logs[1].similarity, "N/A")
  assert.throws(() => normalizeLogs({}), /Invalid log response/)
})

test("upload response must carry a non-empty string", () => {
  assert.throws(() => readApkUrl({ apkUrl: 2 }), /missing APK URL/)
  assert.throws(() => readApkUrl({ apkUrl: "  " }), /missing APK URL/)
  assert.equal(readApkUrl({ apkUrl: "/demo.apk" }), "/demo.apk")
})
