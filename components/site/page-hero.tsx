import type { ReactNode } from "react"

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <header className="relative overflow-hidden border-b border-outline-variant bg-surface-container-low">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,var(--primary-container),transparent_70%)] opacity-80"
      />
      <div className="relative mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
        <p className="text-xs font-semibold text-primary">{eyebrow}</p>
        <h1 className="mt-2 max-w-3xl text-3xl leading-tight font-bold text-balance sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-8 text-pretty text-on-surface-variant">
          {description}
        </p>
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </header>
  )
}
