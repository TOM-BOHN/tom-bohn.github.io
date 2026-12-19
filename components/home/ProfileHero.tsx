import Link from 'next/link'
import { ProfilePhoto, ProfilePhotoPickers } from '@/components/ProfilePhoto'
import { RoleLine } from '@/components/RoleTypewriter'
import { textLinkClass } from '@/components/ui/buttonStyles'
import { GetInTouchButton } from '@/components/ui/ctaButtons'
import { ArrowRightIcon } from '@/components/ui/icons'
import { glassPanelClass } from '@/components/ui/TitledCard'
import { SITE } from '@/lib/site'

/**
 * Home's first screen: role line, name and short bio with its calls to action, beside the photo;
 * during Winter Disco the photo's dress-up pickers follow, right under the photo on phones.
 */
export function ProfileHero() {
  return (
    <>
      <RoleLine className="fade-in-up" />

      <div className="mb-16">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="fade-in-up fade-in-up-delay-1">
            <h1 className="text-6xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">{SITE.name}</span>
            </h1>
            {/* The bio and its calls to action sit in the same container as the About sections. */}
            <div className={glassPanelClass}>
              <p className="text-lg text-text-secondary leading-loose mb-5">
                Product manager and software designer specializing in AI products, data management, and analytics. I
                bridge product strategy with hands-on development, using software engineering tools and LLMs to define
                product details, explore ideas faster, and build proof-of-concepts that directly address customer needs.
              </p>
              <p className="text-lg text-text-secondary leading-loose mb-6">
                Currently leading AI product initiatives at Salesforce, focusing on data management maturity and metadata
                AI solutions. Passionate about building data products that power trusted AI, and sharing insights on
                product strategy, data governance, and technical leadership.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <GetInTouchButton />
                <Link href="/about/" className={textLinkClass}>
                  More about me
                  <ArrowRightIcon />
                </Link>
              </div>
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
