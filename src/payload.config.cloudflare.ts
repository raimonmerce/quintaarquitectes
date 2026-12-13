import fs from 'node:fs'
import path from 'node:path'
import { getCloudflareContext, type CloudflareContext } from '@opennextjs/cloudflare'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { r2Storage } from '@payloadcms/storage-r2'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import type { GetPlatformProxyOptions } from 'wrangler'
import { fileURLToPath } from 'node:url'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Users } from './collections/Users'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const realpath = (value: string) => {
  try {
    return fs.existsSync(value) ? fs.realpathSync(value) : undefined
  } catch {
    return undefined
  }
}

const isCLI = process.argv.some((value) => {
  const resolved = realpath(value)
  return Boolean(
    resolved &&
      (resolved.endsWith(path.join('payload', 'bin.js')) ||
        resolved.endsWith(path.join('next', 'dist', 'bin', 'next'))),
  )
})
const isProduction = process.env.NODE_ENV === 'production'
const isCloudflareBuild = process.env.CLOUDFLARE_BUILD === 'true'
const useRemoteBindings = process.env.CLOUDFLARE_REMOTE_BINDINGS === 'true'
const isCloudflareSeed =
  process.env.SEED_CLOUDFLARE_LOCAL === 'true' ||
  process.env.SEED_CLOUDFLARE_REMOTE === 'true'

export const cloudflare: CloudflareContext =
  isCLI || !isProduction || isCloudflareBuild || isCloudflareSeed
    ? await getCloudflareContextFromWrangler()
    : await getCloudflareContext({ async: true })

const secret = process.env.PAYLOAD_SECRET
if (!secret) {
  throw new Error('PAYLOAD_SECRET is required for the Cloudflare deployment.')
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname, 'app', '(payload)'),
    },
  },
  auth: {
    passwordHashIterations: 100000,
  },
  collections: [Users, Media, Projects],
  editor: lexicalEditor(),
  localization: {
    defaultLocale: 'cat',
    fallback: true,
    locales: ['cat', 'es', 'en'],
  },
  secret,
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteD1Adapter({ binding: cloudflare.env.DB, push: !isProduction }),
  plugins: [
    r2Storage({
      bucket: cloudflare.env.R2,
      collections: { media: true },
    }),
  ],
})

async function getCloudflareContextFromWrangler(): Promise<CloudflareContext> {
  const { getPlatformProxy } = await import(
    /* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`
  )

  return getPlatformProxy({
    configPath: process.env.CLOUDFLARE_CONFIG_PATH,
    environment: process.env.CLOUDFLARE_ENV,
    remoteBindings: useRemoteBindings,
  } satisfies GetPlatformProxyOptions)
}
