import { getPayload } from 'payload'
import projects from '../src/data/ProjectsData'
import catTranslations from '../src/locales/cat/translation.json'
import esTranslations from '../src/locales/es/translation.json'
import enTranslations from '../src/locales/en/translation.json'
import { existsSync } from 'node:fs'
import path from 'node:path'

const locales = ['cat', 'es', 'en'] as const
type Locale = (typeof locales)[number]

const translations = {
  cat: catTranslations,
  es: esTranslations,
  en: enTranslations,
}

function sourcePath(assetPath: string): string {
  const relativePath = assetPath.replace(/^\/+/, '')
  if (!relativePath.startsWith('src/assets/')) {
    throw new Error(`Unexpected project image path: ${assetPath}`)
  }

  const absolutePath = path.resolve(process.cwd(), relativePath)
  if (!existsSync(absolutePath)) {
    throw new Error(`Project image is missing: ${absolutePath}`)
  }
  return absolutePath
}

function translate(locale: Locale, key: string): string {
  const value = key.split('.').reduce<unknown>((current, part) => {
    if (typeof current !== 'object' || current === null || !(part in current)) {
      return undefined
    }
    return (current as Record<string, unknown>)[part]
  }, translations[locale])

  if (typeof value !== 'string') {
    throw new Error(`Missing ${locale} translation for "${key}".`)
  }
  return value
}

async function getSeedConfig() {
  if (process.env.SEED_CLOUDFLARE_LOCAL === 'true') {
    if (process.env.CLOUDFLARE_REMOTE_BINDINGS === 'true') {
      throw new Error('Local Cloudflare seeding cannot use remote bindings.')
    }
    return (await import('../src/payload.config.cloudflare')).default
  }

  if (process.env.SEED_CLOUDFLARE_REMOTE === 'true') {
    if (process.env.CLOUDFLARE_REMOTE_BINDINGS !== 'true') {
      throw new Error('Remote Cloudflare seeding requires CLOUDFLARE_REMOTE_BINDINGS=true.')
    }
    return (await import('../src/payload.config.cloudflare')).default
  }

  return (await import('../src/payload.config')).default
}

export async function seedProjects() {
  const payload = await getPayload({ config: await getSeedConfig() })
  const mediaIds = new Map<string, number | string>()

  const getMediaId = async (assetPath: string) => {
    const cachedId = mediaIds.get(assetPath)
    if (cachedId) return cachedId

    const absolutePath = sourcePath(assetPath)
    const legacyPath = path.relative(process.cwd(), absolutePath).replace(/\\/g, '/')
    const existing = await payload.find({
      collection: 'media',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: { legacyPath: { equals: legacyPath } },
    })
    const media = existing.docs[0]
      ? await payload.update({
          collection: 'media',
          data: { alt: path.basename(absolutePath), legacyPath },
          filePath: absolutePath,
          id: existing.docs[0].id,
          overrideAccess: true,
          overwriteExistingFiles: true,
        })
      : await payload.create({
          collection: 'media',
          data: { alt: path.basename(absolutePath), legacyPath },
          filePath: absolutePath,
          overrideAccess: true,
        })

    mediaIds.set(assetPath, media.id)
    return media.id
  }

  for (const project of Object.values(projects)) {
    const thumbnail = await getMediaId(project.thumbnail)
    const images = []
    for (const imagePath of project.images) {
      images.push(await getMediaId(imagePath))
    }

    const existing = await payload.find({
      collection: 'projects',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: { key: { equals: project.key } },
    })
    const sharedData = {
      key: project.key,
      thumbnail,
      images,
      date: project.date,
      type: project.type,
      state: project.state,
    }
    const localized = (locale: Locale) => ({
      name: translate(locale, project.name),
      description: translate(locale, project.description),
      location: translate(locale, project.location),
    })
    const catData = { ...sharedData, ...localized('cat') }
    const document = existing.docs[0]
      ? await payload.update({
          collection: 'projects',
          data: catData,
          id: existing.docs[0].id,
          locale: 'cat',
          overrideAccess: true,
        })
      : await payload.create({
          collection: 'projects',
          data: catData,
          locale: 'cat',
          overrideAccess: true,
        })

    for (const locale of locales.slice(1)) {
      await payload.update({
        collection: 'projects',
        data: { ...sharedData, ...localized(locale) },
        id: document.id,
        locale,
        overrideAccess: true,
      })
    }

    console.info(`Seeded project "${project.key}".`)
  }
}
