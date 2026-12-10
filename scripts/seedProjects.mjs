import 'dotenv/config'
import { build } from 'esbuild'
import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

if (!process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET is required. Set it in the root .env file before seeding.')
}

const bundlePath = path.resolve(process.cwd(), '.payload-seed.mjs')

try {
  await build({
    absWorkingDir: process.cwd(),
    bundle: true,
    entryPoints: ['scripts/seedProjects.ts'],
    format: 'esm',
    outfile: bundlePath,
    packages: 'external',
    platform: 'node',
    target: 'node22',
  })

  const { seedProjects } = await import(`${pathToFileURL(bundlePath).href}?t=${Date.now()}`)
  await seedProjects()
} finally {
  if (existsSync(bundlePath)) {
    await rm(bundlePath)
  }
}

process.exit(0)
