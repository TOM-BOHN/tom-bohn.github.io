'use client'

const LINKS = [
  { label: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/Xanga' },
  { label: 'Medium', href: 'https://medium.com/@successvet/what-happened-to-xanga-98195df1de2' },
  { label: 'Web Design Museum', href: 'https://www.webdesignmuseum.org/gallery/xanga-in-2002' },
]

export function XangaHistoryApplet() {
  return (
    <div className="space-y-2 text-sm text-text-secondary">
      <p>
        A tiny time capsule of one of the internet&apos;s most iconic early social blogging
        platforms.
      </p>

      {/* No overflow-hidden on the <li>s: it clips the outside list markers,
          which is what hid the bullets before. */}
      <ul className="list-disc space-y-1 pl-5 text-xs marker:text-text-secondary">
        {LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-(--link) underline underline-offset-2 hover:text-(--link-hover) focus-visible:text-(--link-hover)"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
