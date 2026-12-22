'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { site } from '@/lib/site'
import { LogoMark } from '@/components/LogoMark'

export function Nav() {
  const pathname = usePathname()
  const links = (className: string) =>
    site.nav.map((item) => {
      const current = pathname === item.href || pathname.startsWith(`${item.href}/`)
      return (
        <Link
          key={item.href}
          href={item.href}
          aria-current={current ? 'page' : undefined}
          className={`${className} hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8`}
        >
          {item.label}
        </Link>
      )
    })

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 glass">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-6 py-2 sm:py-3.5">
        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-2 font-bold text-ink sm:min-h-0">
          <LogoMark />
          {site.name}
        </Link>
        <div className="hidden items-center gap-5 text-sm text-muted sm:flex">{links('')}</div>
      </nav>
      <nav aria-label="Sections" className="border-t border-border/50 sm:hidden">
        <div className="mx-auto flex max-w-6xl justify-between gap-2 overflow-x-auto px-4 text-xs font-semibold text-muted">
          {links('flex min-h-11 min-w-9 shrink-0 items-center justify-center')}
        </div>
      </nav>
    </header>
  )
}
