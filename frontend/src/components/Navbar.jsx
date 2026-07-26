import { useEffect, useState } from 'react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { BrandLogo, BrandLogoOnDark } from './BrandLogo'

const links = [
  { label: '서비스', href: '#features' },
  { label: '실시간 MRI', href: '#live' },
  { label: '프로세스', href: '#howitworks' },
  { label: '플랫폼', href: '#platform' },
  { label: '파트너', href: '#partners' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const light = scrolled

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        light
          ? 'bg-white/95 backdrop-blur-md border-b border-[var(--wm-line)] shadow-[0_4px_24px_rgba(10,22,40,0.06)]'
          : 'bg-transparent'
      }`}
    >
      <div className="wm-container flex h-[72px] items-center justify-between">
        <a href="#top" className="flex items-center shrink-0" aria-label="Wemeet Mobility">
          {light ? (
            <BrandLogo className="h-7 w-auto" />
          ) : (
            <BrandLogoOnDark />
          )}
        </a>

        <nav className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`px-3.5 py-2 rounded-full text-[13px] font-medium transition-colors ${
                light
                  ? 'text-[var(--wm-muted)] hover:text-[var(--wm-ink)] hover:bg-black/[0.04]'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <a
            href="mailto:sales@wemeetmobility.com"
            className={`wm-btn !min-h-10 !px-4 text-sm ${light ? 'wm-btn-outline' : 'wm-btn-ghost'}`}
          >
            문의하기
          </a>
          <a href="#platform" className="wm-btn wm-btn-primary !min-h-10 !px-4 text-sm">
            플랫폼 체험
          </a>
        </div>

        <button
          type="button"
          className={`lg:hidden p-2 ${light ? 'text-[var(--wm-ink)]' : 'text-white'}`}
          onClick={() => setOpen((v) => !v)}
          aria-label="메뉴"
        >
          {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden bg-white border-t border-[var(--wm-line)] px-6 py-4">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-3 text-sm font-medium text-[var(--wm-ink)] border-b border-[var(--wm-line)]"
            >
              {l.label}
            </a>
          ))}
          <a href="#platform" onClick={() => setOpen(false)} className="mt-4 wm-btn wm-btn-primary w-full">
            플랫폼 체험
          </a>
        </div>
      )}
    </header>
  )
}
