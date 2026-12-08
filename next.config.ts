import type { NextConfig } from "next"
import { endpoint } from "./src/lib/device-api-data"

const nextConfig: NextConfig = {
  async rewrites() {
    const destination = endpoint(process.env.DEVICE_LIST_URL)
    return destination ? [{ source: "/api/device/listDevice", destination }] : []
  },
}

export default nextConfig
