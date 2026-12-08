"use client"

import * as React from "react"
import { Search, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { DeviceLog } from "../types"
import { fetchDeviceLogs } from "../lib/api"
import {
  EMPTY_DEVICE_LOG_FILTERS,
  filterDeviceLogs,
  getLogPageWindow,
  hasLogFilters,
  normalizeLogFilters,
  validateLogFilters,
  type DeviceLogFilters,
} from "../lib/device-log-filters"

export function DeviceLogsTable() {
  const [logs, setLogs] = React.useState<DeviceLog[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [currentPage, setCurrentPage] = React.useState(1)
  const [filters, setFilters] = React.useState(EMPTY_DEVICE_LOG_FILTERS)
  const [appliedFilters, setAppliedFilters] = React.useState(EMPTY_DEVICE_LOG_FILTERS)
  const [filterError, setFilterError] = React.useState<string | null>(null)
  const filteredLogs = React.useMemo(() => filterDeviceLogs(logs, appliedFilters), [logs, appliedFilters])

  const itemsPerPage = 10
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage)
  const page = Math.min(currentPage, Math.max(1, totalPages))
  const startIndex = (page - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentLogs = filteredLogs.slice(startIndex, endIndex)
  const pages = getLogPageWindow(totalPages, page)

  const uniqueDeviceCodes = [...new Set(logs.map((log) => log.deviceCode))]
    .filter((code) => code && code !== "all")
    .sort()

  // Fetch logs on component mount
  React.useEffect(() => {
    const loadLogs = async () => {
      try {
        setError(null)
        const fetchedLogs = await fetchDeviceLogs()
        setLogs(fetchedLogs)
      } catch (err) {
        console.error("Error loading logs:", err)
        setError("Unable to load device logs.")
      } finally {
        setLoading(false)
      }
    }

    loadLogs()
  }, [])

  const handleFilterChange = (key: keyof DeviceLogFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setFilterError(null)
  }

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextFilters = normalizeLogFilters(filters)
    const error = validateLogFilters(nextFilters)
    if (error) {
      setFilterError(error)
      return
    }
    setFilterError(null)
    setAppliedFilters(nextFilters)
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setFilters(EMPTY_DEVICE_LOG_FILTERS)
    setAppliedFilters(EMPTY_DEVICE_LOG_FILTERS)
    setFilterError(null)
    setCurrentPage(1)
  }

  const hasActiveFilters = hasLogFilters(appliedFilters)
  const canClear = hasActiveFilters || hasLogFilters(filters)

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Device Logs</h1>
          <p className="text-muted-foreground">View and analyze device activity logs</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-muted-foreground">Loading logs...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Device Logs</h1>
          <p className="text-muted-foreground">View and analyze device activity logs</p>
          {error && (
            <p className="text-sm text-orange-600 bg-orange-100 px-2 py-1 rounded mt-2 inline-block">
              {error}
            </p>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <form className="space-y-4" aria-label="Filter activity logs" onSubmit={handleSearch}>
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                aria-label="Search device logs"
                placeholder="Search by device code, full name, result, or note..."
                value={filters.searchTerm}
                onChange={(e) => handleFilterChange("searchTerm", e.target.value)}
                className="pl-10 pr-4"
              />
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="text-sm font-medium mb-2 block">Device Code</label>
                <Select value={filters.deviceCode} onValueChange={(value) => handleFilterChange("deviceCode", value)}>
                  <SelectTrigger aria-label="Device code">
                    <SelectValue placeholder="All Devices" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Devices</SelectItem>
                    {uniqueDeviceCodes.map((code) => (
                      <SelectItem key={code} value={code}>
                        {code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={filters.accessType} onValueChange={(value) => handleFilterChange("accessType", value)}>
                  <SelectTrigger aria-label="Access status">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="0">Valid</SelectItem>
                    <SelectItem value="1">Invalid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-[150px]">
                <label className="text-sm font-medium mb-2 block" htmlFor="log-from-date">From Date</label>
                <Input
                  type="date"
                  className="w-full"
                  id="log-from-date"
                  value={filters.fromDate}
                  onChange={(e) => handleFilterChange("fromDate", e.target.value)}
                />
              </div>
              <div className="flex-1 min-w-[150px]">
                <label className="text-sm font-medium mb-2 block" htmlFor="log-to-date">To Date</label>
                <Input
                  type="date"
                  className="w-full"
                  id="log-to-date"
                  value={filters.toDate}
                  onChange={(e) => handleFilterChange("toDate", e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6">
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </Button>
                {canClear && (
                  <Button type="button" onClick={clearFilters} variant="outline" className="px-4">
                    <X className="mr-2 h-4 w-4" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
            {filterError && <p role="alert" className="text-sm text-red-700">{filterError}</p>}
          </form>
        </CardContent>
      </Card>

      {/* Results Summary */}
      {hasActiveFilters && (
        <div role="status" className="text-sm text-muted-foreground">
          Showing {filteredLogs.length} of {logs.length} entries
          {appliedFilters.searchTerm && ` matching "${appliedFilters.searchTerm}"`}
        </div>
      )}

      <Card>
        <CardHeader className="bg-gray-50 border-b">
          <CardTitle className="font-bold">Activity Logs</CardTitle>
          <CardDescription>Recent events and activities from all connected devices</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100 hover:bg-gray-100">
                  <TableHead className="font-bold text-foreground py-3">Device Code</TableHead>
                  <TableHead className="font-bold text-foreground">Status</TableHead>
                  <TableHead className="font-bold text-foreground">Full Name</TableHead>
                  <TableHead className="font-bold text-foreground">Time</TableHead>
                  <TableHead className="font-bold text-foreground">Result</TableHead>
                  <TableHead className="font-bold text-foreground">Similarity</TableHead>
                  <TableHead className="font-bold text-foreground">Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {logs.length === 0 ? "No logs available" : "No logs found matching your search criteria"}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentLogs.map((log, index) => (
                    <TableRow
                      key={index}
                      className={`
                        transition-colors duration-150 hover:bg-muted/30
                        ${index % 2 === 0 ? "bg-background" : "bg-muted/10"}
                      `}
                    >
                      <TableCell className="font-semibold py-2">{log.deviceCode}</TableCell>
                      <TableCell className="py-2">
                        <Badge
                          className={`
                            text-xs font-semibold
                            ${
                              log.accessType === "0"
                                ? "bg-green-100 text-green-800 border-green-300 hover:bg-green-200"
                                : "bg-gray-100 text-gray-800 border-gray-300 hover:bg-gray-200"
                            }
                          `}
                          variant="outline"
                        >
                          {log.accessType === "0" ? "Valid" : "Invalid"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium py-2">{log.fullName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground font-mono py-2">{log.time}</TableCell>
                      <TableCell className="py-2">
                        <Badge
                          className={`
                            text-xs font-semibold
                            ${
                              log.result === "Success"
                                ? "bg-green-100 text-green-800 border-green-300 hover:bg-green-200"
                                : log.result === "Failed"
                                  ? "bg-red-100 text-red-800 border-red-300 hover:bg-red-200"
                                  : log.result === "Warning"
                                    ? "bg-orange-100 text-orange-800 border-orange-300 hover:bg-orange-200"
                                    : "bg-gray-100 text-gray-800 border-gray-300 hover:bg-gray-200"
                            }
                          `}
                          variant="outline"
                        >
                          {log.result}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm py-2">{log.similarity}</TableCell>
                      <TableCell className="py-2">
                        <div className="text-sm text-muted-foreground max-w-xs truncate cursor-help" title={log.note}>
                          {log.note}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {filteredLogs.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t bg-gray-50">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredLogs.length)} of {filteredLogs.length} entries
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.max(page - 1, 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {pages.map((item, index) => item === "gap" ? (
                    <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-muted-foreground">…</span>
                  ) : (
                    <Button
                      key={item}
                      variant={page === item ? "default" : "outline"}
                      aria-current={page === item ? "page" : undefined}
                      aria-label={`Page ${item}`}
                      size="sm"
                      className="w-8 h-8 p-0"
                      onClick={() => setCurrentPage(item)}
                    >
                      {item}
                    </Button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.min(page + 1, totalPages))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
