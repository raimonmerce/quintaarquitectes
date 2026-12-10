import Main from "./components/Main"
import { useEffect } from 'react'

function App() {
  useEffect(() => {
    const themeColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-primary')
      .trim()
    const metaTag = document.querySelector('meta[name="theme-color"]')
    if (metaTag && themeColor) metaTag.setAttribute('content', themeColor)
  }, [])

  return (
    <>
      <Main />
    </>
  )
}

export default App
