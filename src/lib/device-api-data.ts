import type { Device, DeviceLog } from "../types"

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function label(value: unknown, fallback: string): string {
  return (typeof value === "string" && value.length > 0) ? value : fallback
}

function count(value: unknown): number {
  const result = typeof value === "number" || typeof value === "string" ? Number(value) : NaN
  return Number.isFinite(result) ? result : 0
}

export function endpoint(value: string | undefined): string | undefined {
  if (!value?.trim()) return undefined
  try {
    const url = new URL(value.trim())
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) {
      return url.href
    }
  } catch {
    // Missing and malformed values both leave this integration disabled.
  }
  return undefined
}

export function normalizeDevices(payload: unknown): Device[] {
  const wrapper = record(payload)
  const rows = Array.isArray(payload) ? payload : wrapper?.devices ?? wrapper?.data
  if (!Array.isArray(rows)) throw new Error("Invalid device response format")
  return rows.flatMap((row: unknown) => {
    const device = record(row)
    const deviceCode = label(device?.deviceCode, "")
    if (!device || !deviceCode) return []
    const performance = record(device.lastPerformance)
    const config = record(device.config)
    return [{
      deviceCode,
      status: device.status === 1 || device.status === "Online" ? "Online" : "Offline",
      lastConnected: label(device.lastConnected, "N/A"),
      location: label(device.location, "N/A"),
      version: label(device.version, "N/A"),
      lastPerformance: {
        cpu: Math.round(count(performance?.cpu) * 100) / 100,
        ram: count(performance?.ram),
        temp: count(performance?.temp),
      },
      unitCompany: label(device.unitCompany, "N/A"),
      deviceName: label(device.deviceName, deviceCode),
      description: label(device.description, "No description available"),
      imei: label(device.imei, "N/A"),
      serverAddress: label(device.serverAddress, "N/A"),
      macAddress: label(device.macAddress, "N/A"),
      temperatureThreshold: count(device.temperatureThreshold),
      faceThreshold: count(device.faceThreshold),
      distance: count(device.distance),
      language: label(device.language, "N/A"),
      area: label(device.area, "N/A"),
      autoReboot: device.autoReboot === true,
      ...(typeof device.soundEnabled === "boolean" ? { soundEnabled: device.soundEnabled } : {}),
      ...(typeof device.ledEnabled === "boolean" ? { ledEnabled: device.ledEnabled } : {}),
      ...(config ? { config: { volume: count(config.volume), brightness: count(config.brightness) } } : {}),
    } satisfies Device]
  })
}

export function normalizeLogs(payload: unknown): DeviceLog[] {
  if (!Array.isArray(payload)) throw new Error("Invalid log response format")
  return payload.flatMap((row: unknown) => {
    const log = record(row)
    if (!log) return []
    const accessType = typeof log.accessType === "number" ? String(log.accessType) : label(log.accessType, "0")
    const score = log.scoreMatch
    const hasScore = (typeof score === "number" || (typeof score === "string" && score.trim() !== "")) &&
      Number.isFinite(Number(score))
    return [{
      deviceCode: label(log.serial, "Unknown"),
      fullName: label(log.fullName, "Unknown"),
      accessType,
      time: label(log.accessTime, "N/A"),
      result: label(log.errorMessage, "Unknown"),
      similarity: hasScore ? `${(Number(score) * 100).toFixed(2)}%` : "N/A",
      note: label(log.errorMessage, "No additional information"),
    }]
  }).sort((a, b) => (Date.parse(b.time) || 0) - (Date.parse(a.time) || 0))
}

export function readApkUrl(payload: unknown): string {
  const result = record(payload)
  if (typeof result?.apkUrl !== "string" || !result.apkUrl.trim()) {
    throw new Error("Invalid upload response: missing APK URL")
  }
  return result.apkUrl
}
