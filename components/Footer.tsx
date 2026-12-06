import Link from 'next/link'
import { FaGithub, FaLinkedin, FaEnvelope, FaRss } from 'react-icons/fa'
import { SiMedium } from 'react-icons/si'
import { RSS_PATH, SITE } from '@/lib/site'
import { FOOTER_ONLY_ITEMS, NAV_SECTIONS } from '@/lib/nav'
import { SmartLink } from '@/components/ui/SmartLink'
import { focusRingClass } from '@/components/ui/buttonStyles'

const LINK_COLOR = 'text-link-muted hover:text-accent-orange transition-colors'
/** 32px square tap target around each 20px icon. */
const ICON_LINK = `inline-flex h-8 w-8 items-center justify-center rounded-sm ${LINK_COLOR} ${focusRingClass}`

const SOCIAL = [
  { href: SITE.linkedinUrl, label: 'LinkedIn', Icon: FaLinkedin },
  { href: SITE.mediumUrl, label: 'Medium', Icon: SiMedium },
  { href: SITE.githubUrl, label: 'GitHub', Icon: FaGithub },
]

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="site-footer border-t border-border bg-bg-secondary py-8 mt-auto">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-text-secondary text-sm">
          {/* Every page, so long pages and the mobile layout don't need a trip back to the header. */}
          <nav aria-label="Site pages" className="mb-5">
            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
              {[...NAV_SECTIONS.flatMap((section) => section.items), ...FOOTER_ONLY_ITEMS].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`inline-flex min-h-6 items-center rounded-sm ${LINK_COLOR} ${focusRingClass}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* Profiles and feed */}
          <div className="flex items-center justify-center gap-3 mb-4" aria-label="Profiles and feed" role="group">
            <Link href="/contact/" className={ICON_LINK} aria-label="Contact">
              <FaEnvelope className="w-5 h-5" aria-hidden="true" />
            </Link>
            {SOCIAL.map(({ href, label, Icon }) => (
              <SmartLink key={label} href={href} className={ICON_LINK}>
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="sr-only">{label}</span>
              </SmartLink>
            ))}
            <a href={RSS_PATH} className={ICON_LINK} aria-label="Blog RSS feed">
              <FaRss className="w-5 h-5" aria-hidden="true" />
            </a>
          </div>
          {/* Second row: Copyright centered */}
          <div className="text-center">
            <p>&copy; {currentYear} {SITE.name}. MIT License.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
