import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import FolderLanding from './components/FolderLanding'
import {
  StoryTab,
  ServicesTab,
  ProcessTab,
  WorkTab,
  ConnectTab,
  ProjectDetail,
  NotFoundTab,
} from './components/Sections'
import { PROJECTS } from './data/projects'

const TABS = [
  { id: 'story', label: 'Story', path: '/story' },
  { id: 'services', label: 'Services', path: '/services' },
  { id: 'process', label: 'Process', path: '/process' },
  { id: 'ventures', label: 'Live Products', path: '/work' },
  { id: 'development', label: 'In Development', path: '/in-development' },
  { id: 'consulting', label: 'Experience', path: '/experience' },
  { id: 'academic', label: 'Academic', path: '/academic' },
  { id: 'connect', label: 'Connect', path: '/connect' },
]

const SHOW_FOLDER = true
const SHOW_WATERMARK = true
const SHOW_GRAIN = true

export default function App() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const tabRefs = useRef([])
  const galleryRef = useRef(null)
  const navRef = useRef(null)
  const menuButtonRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false) // phones only; the row ignores it

  const handleOpen = useCallback(() => navigate('/story'), [navigate])
  const handleClose = useCallback(() => { setMenuOpen(false); navigate('/') }, [navigate])
  const goConnect = useCallback(() => navigate('/connect'), [navigate])

  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const slug = path.startsWith('/work/') ? path.slice(6) : ''
  const openProject = slug ? PROJECTS.find(p => p.slug === slug) : null
  const projectTab = openProject?.category === 'development' ? 'development' : 'ventures'
  const matched = TABS.find(t => t.path === path)
  const landing = SHOW_FOLDER && pathname === '/'
  const tab = matched ? matched.id : (openProject ? projectTab : null)
  const notFound = !landing && !tab

  // Links into Connect sit at the bottom of long pages.
  useEffect(() => {
    if (path === '/connect') galleryRef.current.scrollTop = 0
  }, [path])

  const closeProject = useCallback(() => {
    navigate(state?.from || TABS.find(t => t.id === projectTab).path, { replace: true })
  }, [navigate, state, projectTab])

  const goTab = useCallback((path) => {
    navigate(path)
    if (menuOpen) galleryRef.current.scrollTop = 0
  }, [navigate, menuOpen])

  const selectTab = (path) => {
    goTab(path)
    if (!menuOpen) return
    setMenuOpen(false)
    menuButtonRef.current.focus()
  }

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current.focus()
    }
    const onOutside = (e) => {
      if (!navRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
    }
  }, [menuOpen])

  const onTabKeyDown = useCallback((e) => {
    const forward = e.key === 'ArrowRight' || (menuOpen && e.key === 'ArrowDown')
    const back = e.key === 'ArrowLeft' || (menuOpen && e.key === 'ArrowUp')
    if (!forward && !back && !['Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const from = TABS.findIndex(t => t.id === tab)
    let next
    if (e.key === 'Home') {
      next = 0
    } else if (e.key === 'End') {
      next = TABS.length - 1
    } else if (from === -1) {
      next = forward ? 0 : TABS.length - 1
    } else {
      const step = forward ? 1 : -1
      next = (from + step + TABS.length) % TABS.length
    }
    goTab(TABS[next].path)
    tabRefs.current[next]?.focus()
  }, [tab, menuOpen, goTab])

  if (slug && !openProject) return <Navigate to="/work" replace />

  const focusable = tab || TABS[0].id
  const panel = (id) => ({
    id: `panel-${id}`,
    role: 'tabpanel',
    'aria-labelledby': `tab-${id}`,
    hidden: tab !== id,
  })

  return (
    <div
      className={`paper-warm ${SHOW_GRAIN ? 'grain' : ''}`}
      style={{ minHeight: '100dvh' }}
    >
      <a className="skip-link" href="#main">Skip to content</a>

      {landing && <FolderLanding onOpen={handleOpen} />}

      <div className="gallery" ref={galleryRef} hidden={landing}>
        <div className="gallery-paper-frame">
          <div className="gallery-paper theme-paper">
            <nav className="tabs" aria-label="Sections" ref={navRef}>
              <button
                ref={menuButtonRef}
                type="button"
                className="menu-toggle"
                aria-expanded={menuOpen}
                aria-controls="section-tabs"
                onClick={() => setMenuOpen(o => !o)}
              >
                {TABS.find(t => t.id === tab)?.label || 'Menu'}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>
              </button>
              <div
                id="section-tabs"
                className={`tab-row ${menuOpen ? 'open' : ''}`}
                role="tablist"
                aria-label="Sections"
                aria-orientation={menuOpen ? 'vertical' : undefined}
                onKeyDown={onTabKeyDown}
              >
                {TABS.map((t, i) => (
                  <button
                    key={t.id}
                    ref={el => { tabRefs.current[i] = el }}
                    type="button"
                    id={`tab-${t.id}`}
                    role="tab"
                    aria-selected={tab === t.id}
                    aria-controls={`panel-${t.id}`}
                    tabIndex={focusable === t.id ? 0 : -1}
                    className={`tab ${tab === t.id ? 'active' : ''}`}
                    onClick={() => selectTab(t.path)}
                  >{t.label}</button>
                ))}
              </div>
              {SHOW_FOLDER && (
                <button type="button" className="tab-close" onClick={handleClose}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  Close
                </button>
              )}
            </nav>

            <main id="main" tabIndex={-1}>
              <section {...panel('story')}>
                {SHOW_WATERMARK
                  ? <StoryTab />
                  : <div className="no-mark"><StoryTab /></div>}
              </section>
              <section {...panel('services')}>
                <ServicesTab onGoConnect={goConnect} />
              </section>
              <section {...panel('process')}>
                <ProcessTab />
              </section>
              <section {...panel('ventures')}>
                <WorkTab category="ventures" />
              </section>
              <section {...panel('development')}>
                <WorkTab category="development" />
              </section>
              <section {...panel('consulting')}>
                <WorkTab category="consulting" />
              </section>
              <section {...panel('academic')}>
                <WorkTab category="academic" />
              </section>
              <section {...panel('connect')}>
                <ConnectTab />
              </section>
              {notFound && <NotFoundTab />}
            </main>
          </div>
        </div>
      </div>

      <ProjectDetail project={openProject} onClose={closeProject} />
    </div>
  )
}
