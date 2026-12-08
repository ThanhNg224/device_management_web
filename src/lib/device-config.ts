import type { Device } from "../types"

export function getDeviceConfig(config: Device["config"]): NonNullable<Device["config"]> {
  return { volume: config?.volume ?? 0, brightness: config?.brightness ?? 0 }
}
