import { withPayload } from '@payloadcms/next/withPayload'
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'
import type { NextConfig } from 'next'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

initOpenNextCloudflareForDev()

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  experimental: {
    cpus: 1,
  },
  serverExternalPackages: ['jose'],
  typescript: {
    tsconfigPath:
      process.env.CLOUDFLARE_BUILD === 'true' ? 'tsconfig.cloudflare.json' : 'tsconfig.json',
  },
  turbopack: {
    root: dirname,
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
