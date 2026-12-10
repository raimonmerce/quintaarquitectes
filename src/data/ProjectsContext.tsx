'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Project } from '../types'
import { ProjectsContext, type ProjectsStatus } from './ProjectContext'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getMediaUrl(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (isRecord(value) && typeof value.url === 'string') return value.url
  return undefined
}

function parseProject(value: unknown): Project | undefined {
  if (!isRecord(value)) return undefined

  const thumbnail = getMediaUrl(value.thumbnail)
  if (
    typeof value.key !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.date !== 'number' ||
    (value.type !== 'public' && value.type !== 'private') ||
    (value.state !== 'done' &&
      value.state !== 'in-construction' &&
      value.state !== 'competition') ||
    !thumbnail
  ) {
    return undefined
  }

  const images = Array.isArray(value.images)
    ? value.images.map(getMediaUrl).filter((url): url is string => Boolean(url))
    : []

  return {
    key: value.key,
    name: value.name,
    description: typeof value.description === 'string' ? value.description : '',
    thumbnail,
    images,
    location: typeof value.location === 'string' ? value.location : '',
    date: value.date,
    type: value.type,
    state: value.state,
  }
}

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()
  const requestedLocale = i18n.resolvedLanguage ?? i18n.language
  const locale = ['cat', 'es', 'en'].includes(requestedLocale) ? requestedLocale : 'cat'
  const [projects, setProjects] = useState<Project[]>([])
  const [status, setStatus] = useState<ProjectsStatus>('loading')

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')

    fetch(`/api/projects?depth=1&limit=100&locale=${locale}&sort=key`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Payload projects request failed with status ${response.status}.`)
        }

        const result: unknown = await response.json()
        if (!isRecord(result) || !Array.isArray(result.docs)) {
          throw new Error('Payload projects endpoint returned an invalid response.')
        }

        setProjects(
          result.docs
            .map(parseProject)
            .filter((project): project is Project => Boolean(project)),
        )
        setStatus('ready')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return

        console.error(`Could not load Payload projects for locale "${locale}".`, error)
        setProjects([])
        setStatus('error')
      })

    return () => controller.abort()
  }, [locale])

  const value = useMemo(() => ({ projects, status }), [projects, status])
  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>
}

