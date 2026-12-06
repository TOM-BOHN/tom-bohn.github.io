import type { Metadata } from 'next'
import { FaBug, FaEnvelope, FaLayerGroup, FaLinkedin } from 'react-icons/fa'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ContactCard } from '@/components/contact/ContactCard'
import { CopyEmailButton } from '@/components/contact/CopyEmailButton'
import { SITE, mailto, pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'Contact',
  path: '/contact/',
  description:
    'Reach Thomas Bohn by email or LinkedIn about product, data, and AI work: new opportunities, technical challenges, and collaborations.',
})

export default function Contact() {
  return (
    <PageShell>
      <PageHeader
        title="CONTACT"
        description="Open to conversations about product, data, and AI work, from new opportunities to technical challenges and collaborations. Email is the fastest way to reach me; LinkedIn works too, and the Hub lists every other profile. Spotted a problem with the site itself? There's a place for that at the bottom."
      />

      <div className="space-y-6">
        <ContactCard icon={FaEnvelope} title="Email" cta={{ href: mailto('Hello from thomaslbohn.com'), label: 'Write an email' }}>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-text-primary text-lg font-mono select-all">{SITE.email}</p>
            <CopyEmailButton email={SITE.email} />
          </div>
          <p>
            A line on who you are and what you&apos;d like to talk about helps me reply with something useful.
          </p>
        </ContactCard>

        <ContactCard icon={FaLinkedin} title="LinkedIn" cta={{ href: SITE.linkedinUrl, label: 'Connect on LinkedIn' }} staggerIndex={1}>
          <p>
            My work history, recommendations, and what I&apos;m working on now. Add a note with your connection request
            so I know where we met.
          </p>
        </ContactCard>

        <ContactCard icon={FaLayerGroup} title="Hub" cta={{ href: '/hub/', label: 'Open the Hub' }} staggerIndex={2}>
          <p>
            Every place to find me online on one page: credentials on Credly and Accredible, writing on Medium and
            Substack, plus GitHub and Trailhead.
          </p>
        </ContactCard>

        <ContactCard icon={FaBug} title="Something broken?" cta={{ href: SITE.issuesUrl, label: 'Open an issue on GitHub' }} staggerIndex={3}>
          <p>
            A dead link, a page that looks wrong, or a typo: this site&apos;s source is public, so an issue on GitHub is
            the quickest way to get it fixed. Email works too if you don&apos;t use GitHub.
          </p>
        </ContactCard>
      </div>
    </PageShell>
  )
}
