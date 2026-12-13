import { getCloudflareContext } from '@opennextjs/cloudflare'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { r2Storage } from '@payloadcms/storage-r2'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'node:path'
import { buildConfig } from 'payload'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Users } from './collections/Users'

const secret = process.env.PAYLOAD_SECRET
if (!secret) {
  throw new Error('PAYLOAD_SECRET is required. Set it in the root .env file.')
}

const cloudflare = await getCloudflareContext({ async: true })

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(process.cwd(), 'src', 'app', '(payload)'),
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
    outputFile: path.resolve(process.cwd(), 'src', 'payload-types.ts'),
  },
  db: sqliteD1Adapter({ binding: cloudflare.env.DB, push: false }),
  plugins: [
    r2Storage({
      bucket: cloudflare.env.R2,
      collections: { media: true },
    }),
  ],
})
