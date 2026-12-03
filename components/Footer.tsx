import Link from 'next/link'
import { FaGithub, FaLinkedin, FaEnvelope, FaRss } from 'react-icons/fa'
import { SiMedium } from 'react-icons/si'
import { RSS_PATH, SITE } from '@/lib/site'
import { SmartLink } from '@/components/ui/SmartLink'

const SOCIAL = [
  { href: SITE.linkedinUrl, label: 'LinkedIn', Icon: FaLinkedin },
  { href: SITE.mediumUrl, label: 'Medium', Icon: SiMedium },
  { href: SITE.githubUrl, label: 'GitHub', Icon: FaGithub },
]

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-bg-secondary py-8 mt-auto">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-text-secondary text-sm">
          {/* First row: Icons centered */}
          <div className="flex items-center justify-center gap-6 mb-4">
            <Link
              href="/contact/"
              className="text-text-secondary hover:text-accent-orange transition-colors"
              aria-label="Contact"
            >
              <FaEnvelope className="w-5 h-5" aria-hidden="true" />
            </Link>
            {SOCIAL.map(({ href, label, Icon }) => (
              <SmartLink key={label} href={href} className="text-text-secondary hover:text-accent-orange transition-colors">
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="sr-only">{label}</span>
              </SmartLink>
            ))}
            <a
              href={RSS_PATH}
              className="text-text-secondary hover:text-accent-orange transition-colors"
              aria-label="Blog RSS feed"
            >
              <FaRss className="w-5 h-5" aria-hidden="true" />
            </a>
          </div>
          {/* Second row: Copyright centered */}
          <div className="text-center">
            <p>&copy; {currentYear} Thomas Bohn. MIT License.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
