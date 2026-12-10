'use client'

import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import i18n from '@/i18n'
import App from '@/App'
import { ProjectsProvider } from '@/data/ProjectsContext'

export default function SiteClient() {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return <main aria-live="polite">Loading website...</main>
  }

  return (
    <I18nextProvider i18n={i18n}>
      <ProjectsProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ProjectsProvider>
    </I18nextProvider>
  )
}
