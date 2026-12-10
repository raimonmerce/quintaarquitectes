import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { r2Storage } from '@payloadcms/storage-r2'

declare global {
  interface CloudflareEnv {
    DB: Parameters<typeof sqliteD1Adapter>[0]['binding']
    R2: Parameters<typeof r2Storage>[0]['bucket']
  }
}

export {}
