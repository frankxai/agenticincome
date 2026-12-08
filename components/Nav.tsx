import Link from 'next/link'
import { site } from '@/lib/site'
import { LogoMark } from '@/components/LogoMark'

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 glass">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6"
      >
        <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 font-bold text-ink">
          <LogoMark />
          <span className="whitespace-nowrap">{site.name}</span>
        </Link>

        <div className="hidden items-center gap-4 text-sm text-muted lg:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center whitespace-nowrap transition-colors hover:text-ink"
              target={item.href.startsWith('http') ? '_blank' : undefined}
              rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Ten links on a phone are not a nav strip. A native disclosure keeps this keyboard
            accessible and needs no JavaScript or client component. */}
        <details className="nav-disclosure lg:hidden">
          <summary>Menu</summary>
          <div className="nav-panel">
            {site.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="min-h-[44px]"
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </details>
      </nav>
    </header>
  )
}
