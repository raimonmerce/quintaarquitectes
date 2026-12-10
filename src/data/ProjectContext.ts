import { createContext } from 'react'
import type { Project } from '../types'

export type ProjectsStatus = 'loading' | 'ready' | 'error'

export type ProjectsContextValue = {
  projects: Project[]
  status: ProjectsStatus
}

export const ProjectsContext = createContext<ProjectsContextValue | null>(null)
