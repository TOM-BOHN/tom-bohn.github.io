'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FaLinkedin, FaEnvelope, FaCopy, FaCheck, FaLayerGroup } from 'react-icons/fa'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const email = 'hello@thomaslbohn.com'
  const linkedinUrl = 'https://www.linkedin.com/in/thomaslbohn'

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy email:', err)
    }
  }

  return (
    <PageShell>
      <PageHeader
        title="CONTACT"
        description="Open to conversations about product, data, and AI work, from new opportunities to technical challenges and collaborations. Reach me by email or on LinkedIn, or find every profile on the Hub."
      />

          <div className="space-y-6">
            {/* Email Section */}
            <ScrollReveal>
            <div className="glass-card shine-effect rounded-xl p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-linear-to-br from-btn-primary to-btn-primary-hover rounded-xl flex items-center justify-center icon-bounce shadow-lg">
                  <FaEnvelope className="w-6 h-6 text-btn-primary-text" />
                </div>
                <h2 className="text-2xl font-semibold text-text-primary">Email</h2>
              </div>
            <div className="flex items-center gap-3 mb-4">
              <p className="text-text-primary text-lg font-mono">{email}</p>
              <button
                onClick={copyToClipboard}
                className="p-2 hover:bg-bg-primary rounded-sm transition-colors group"
                title="Copy email to clipboard"
                aria-label="Copy email to clipboard"
              >
                {copied ? (
                  <FaCheck className="w-4 h-4 text-green-500" />
                ) : (
                  <FaCopy className="w-4 h-4 text-text-secondary group-hover:text-accent transition-colors" />
                )}
              </button>
            </div>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group"
            >
              <FaEnvelope className="w-4 h-4" />
              Send me an email
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
          </ScrollReveal>

          {/* LinkedIn Section */}
          <ScrollReveal delayMs={100}>
          <div className="glass-card shine-effect rounded-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              {/* Shares the same primary tokens as the Email badge above (rather
                  than a fixed brand-orange) so the two contact channels read as
                  one consistent color instead of an arbitrary blue/orange pair. */}
              <div className="w-12 h-12 bg-linear-to-br from-btn-primary to-btn-primary-hover rounded-xl flex items-center justify-center icon-bounce shadow-lg">
                <FaLinkedin className="w-6 h-6 text-btn-primary-text" />
              </div>
              <h2 className="text-2xl font-semibold text-text-primary">LinkedIn</h2>
            </div>
            <p className="text-text-secondary mb-4">
              Connect with me on LinkedIn to stay updated with my professional journey and network.
            </p>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group"
            >
              <FaLinkedin className="w-4 h-4" />
              Visit my LinkedIn profile
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
          </ScrollReveal>

          {/* Hub Section */}
          <ScrollReveal delayMs={200}>
          <div className="glass-card shine-effect rounded-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-linear-to-br from-btn-primary to-btn-primary-hover rounded-xl flex items-center justify-center icon-bounce shadow-lg">
                <FaLayerGroup className="w-6 h-6 text-btn-primary-text" />
              </div>
              <h2 className="text-2xl font-semibold text-text-primary">Hub</h2>
            </div>
            <p className="text-text-secondary mb-4">
              Every place to find me online on one page: credentials on Credly and Accredible, writing on
              Medium and Substack, plus LinkedIn, GitHub, and Trailhead.
            </p>
            <Link
              href="/hub"
              className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group"
            >
              <FaLayerGroup className="w-4 h-4" />
              Open the Hub
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
          </ScrollReveal>
          </div>
    </PageShell>
  )
}
