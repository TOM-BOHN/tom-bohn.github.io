export function XangaAppletFrame({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="xanga-applet border-4 border-border bg-bg-secondary">
      <div className="px-2.5 pt-2 pb-1">
        <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-accent whitespace-nowrap">
          {title}
        </h2>
      </div>
      <div className="px-2.5 pb-2.5">{children}</div>
    </section>
  )
}

