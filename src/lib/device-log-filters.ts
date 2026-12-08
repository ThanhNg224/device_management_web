import type { DeviceLog } from "../types"

export interface DeviceLogFilters {
  deviceCode: string
  accessType: string
  fromDate: string
  toDate: string
  searchTerm: string
}

export const EMPTY_DEVICE_LOG_FILTERS: DeviceLogFilters = {
  deviceCode: "all",
  accessType: "all",
  fromDate: "",
  toDate: "",
  searchTerm: "",
}

function calendarDay(value: string): string | null {
  const day = /^(\d{4}-\d{2}-\d{2})(?:$|[T ])/.exec(value)?.[1]
  if (!day) return null
  const midnight = new Date(`${day}T00:00:00.000Z`)
  if (!Number.isFinite(midnight.valueOf()) || !midnight.toISOString().startsWith(day)) return null
  return day
}

export function normalizeLogFilters(filters: DeviceLogFilters): DeviceLogFilters {
  return { ...filters, searchTerm: filters.searchTerm.trim() }
}

export function validateLogFilters({ fromDate, toDate }: DeviceLogFilters): string | null {
  if ((fromDate && calendarDay(fromDate) !== fromDate) || (toDate && calendarDay(toDate) !== toDate)) {
    return "Enter valid calendar dates."
  }
  if (fromDate && toDate && fromDate > toDate) return "The end date must be on or after the start date."
  return null
}

export function hasLogFilters(filters: DeviceLogFilters): boolean {
  return filters.deviceCode !== "all" || filters.accessType !== "all" ||
    Boolean(filters.fromDate || filters.toDate || filters.searchTerm.trim())
}

export function filterDeviceLogs(logs: DeviceLog[], filters: DeviceLogFilters): DeviceLog[] {
  const { deviceCode, accessType, fromDate, toDate, searchTerm } = normalizeLogFilters(filters)
  const query = searchTerm.toLowerCase()
  return logs.filter((log) => {
    if (deviceCode !== "all" && log.deviceCode !== deviceCode) return false
    if (accessType !== "all" && String(log.accessType) !== accessType) return false
    if (fromDate || toDate) {
      // Compare the printed calendar date, not a UTC conversion of the log's timezone.
      const day = calendarDay(log.time)
      if (!day || (fromDate && day < fromDate) || (toDate && day > toDate)) return false
    }
    return !query || [log.deviceCode, log.fullName, log.note, log.result]
      .some((field) => String(field ?? "").toLowerCase().includes(query))
  })
}

export function getLogPageWindow(totalPages: number, currentPage: number): (number | "gap")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)
  const start = Math.min(Math.max(currentPage - 1, 2), totalPages - 3)
  const last = start + 2
  return [1, ...(start > 2 ? ["gap" as const] : []), start, start + 1, last,
    ...(last < totalPages - 1 ? ["gap" as const] : []), totalPages]
}
