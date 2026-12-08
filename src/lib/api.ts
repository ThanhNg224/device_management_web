import type { Device, DeviceLog } from "../types"
import { endpoint, normalizeDevices, normalizeLogs, readApkUrl } from "./device-api-data"

export async function fetchDevices(): Promise<Device[]> {
  try {
    const response = await fetch("/api/device/listDevice", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error("Device inventory is unavailable")
    return normalizeDevices(await response.json())
  } catch {
    const { mockDevices } = await import("../data/devicesMock")
    return mockDevices
  }
}

export function isApkUploadConfigured(): boolean {
  return endpoint(process.env.NEXT_PUBLIC_DEVICE_UPLOAD_URL) !== undefined
}

export async function uploadApk(file: File, deviceSerial: string): Promise<{ apkUrl: string }> {
  const url = endpoint(process.env.NEXT_PUBLIC_DEVICE_UPLOAD_URL)
  if (!url) throw new Error("APK upload is unavailable until configured")

  const form = new FormData()
  form.append("fileApk", file)
  form.append("devices", JSON.stringify([{ serial: deviceSerial }]))
  const response = await fetch(url, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(30000),
  })
  if (!response.ok) throw new Error(`Upload failed (HTTP ${response.status})`)
  return { apkUrl: readApkUrl(await response.json()) }
}

export async function fetchDeviceLogs(): Promise<DeviceLog[]> {
  const url = endpoint(process.env.NEXT_PUBLIC_DEVICE_LOGS_URL)
  if (url) {
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(10000),
      })
      if (response.ok) return normalizeLogs(await response.json())
    } catch {
      // Missing or invalid live data uses the same example records as demo mode.
    }
  }
  const { mockLogs } = await import("../data/logsMock")
  return mockLogs
}
