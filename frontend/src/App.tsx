import { useEffect, useState } from 'react'
import AboutPage from './AboutPage'
import AdminPage from './AdminPage'
import SchemaLabsPage from './SchemaLabsPage'

/** Routed on the URL hash so the GitHub Pages demo works without a server: the front page, #/about and #/admin. */
export default function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const onChange = () => setHash(location.hash)
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [hash])
  if (hash === '#/admin') return <AdminPage />
  if (hash === '#/about') return <AboutPage />
  return <SchemaLabsPage />
}
