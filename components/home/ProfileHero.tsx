import Link from 'next/link'
import { ProfilePhoto, ProfilePhotoPickers } from '@/components/ProfilePhoto'
import { RoleLine } from '@/components/RoleTypewriter'
import { focusRingClass, primaryButtonClass, secondaryButtonClass, textLinkClass } from '@/components/ui/buttonStyles'
import { dividerClass } from '@/components/ui/cardStyles'
import { ArrowRightIcon, MailIcon } from '@/components/ui/icons'
import { glassPanelClass } from '@/components/ui/TitledCard'
import { HERO_PROOF } from '@/lib/heroProof'
import { projectPath } from '@/lib/projectModel'
import { SITE } from '@/lib/site'

/**
 * Home's first screen: role line, name, one sentence on what I do, the way to the work, and
 * three results, beside the photo. On a phone the sentence and buttons fit without scrolling
 * (#416); the longer bio is About's. During Winter Disco the photo's dress-up pickers follow,
 * right under the photo on phones.
 */
export function ProfileHero() {
  return (
    <>
      <RoleLine className="fade-in-up" />

      <div className="mb-16">
        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          <div className="fade-in-up fade-in-up-delay-1 md:self-center">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-5 md:mb-6">
              <span className="gradient-text">{SITE.name}</span>
            </h1>
            {/* The pitch and its calls to action sit in the same container as the About sections. */}
            <div className={glassPanelClass}>
              <p className="text-lg text-text-primary leading-relaxed mb-5">
                I&apos;m a product manager and software designer at Salesforce. I build AI and data products that show
                customers what to do next.
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <Link href="/projects/" className={primaryButtonClass}>
                  See my work
                </Link>
                <Link href="/contact/" className={secondaryButtonClass}>
                  <MailIcon className="w-4 h-4" />
                  Get in touch
                </Link>
                <Link href="/about/" className={textLinkClass}>
                  More about me
                  <ArrowRightIcon />
                </Link>
              </div>
              <ul className={`${dividerClass} mt-5 pt-5 grid grid-cols-3 gap-3 sm:gap-5`} aria-label="Results">
                {HERO_PROOF.map(({ value, label, project }) => (
                  <li key={project}>
                    <Link href={projectPath(project)} className={`group block rounded-sm ${focusRingClass}`}>
                      <span className="block text-2xl font-bold text-accent-heading">{value}</span>
                      <span className="block text-xs leading-snug text-text-secondary underline decoration-border underline-offset-2 group-hover:text-link-hover">
                        {label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Centered both ways, so the photo lines up with the middle of the text block. */}
          <div className="flex items-center justify-center fade-in-up fade-in-up-delay-2">
            <ProfilePhoto />
          </div>
        </div>
        <ProfilePhotoPickers className="mt-4 md:mt-8 fade-in-up fade-in-up-delay-2" />
      </div>
    </>
  )
}
