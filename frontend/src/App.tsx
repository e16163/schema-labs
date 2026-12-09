import { useEffect, useState } from 'react'
import AdminPage from './AdminPage'
import SchemaLabsPage from './SchemaLabsPage'

/** Two pages, routed on the URL hash so the GitHub Pages demo works without a server: the front page and #/admin. */
export default function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const onChange = () => setHash(location.hash)
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [hash])
  return hash === '#/admin' ? <AdminPage /> : <SchemaLabsPage />
}
