import type { ReactNode } from 'react'
import '../../App.css'

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ca">
      <body>{children}</body>
    </html>
  )
}
