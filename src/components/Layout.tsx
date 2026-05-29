import { Link, useLocation } from 'react-router-dom'
import { IndianRupee } from 'lucide-react'

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        padding: '0 16px',
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)',
        background: 'rgba(13,13,15,0.85)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          textDecoration: 'none',
          color: 'var(--text)',
        }}>
          <div style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <IndianRupee size={15} color="white" strokeWidth={2.5} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.3px' }}>Hisaab</span>
        </Link>

        {!isHome && (
          <Link to="/" style={{
            fontSize: 13,
            color: 'var(--text2)',
            textDecoration: 'none',
            padding: '6px 12px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            transition: 'all 0.15s',
            whiteSpace: 'nowrap',
          }}>
            ← Groups
          </Link>
        )}
      </header>

      {/*
        ✅ Mobile-first padding: 16px on mobile, 24px on wider screens.
        maxWidth 880 keeps it readable on desktop.
        padding-bottom 32px so last card is not hidden behind phone nav bars.
      */}
      <main style={{
        flex: 1,
        padding: '24px 16px 48px',
        maxWidth: 880,
        margin: '0 auto',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        {children}
      </main>
    </div>
  )
}