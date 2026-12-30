import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import {
  SOCIAL_KEYS,
  SOCIAL_LABELS,
  type SiteSettings,
  type SocialKey,
} from "@/lib/site"

function BrandIcon({ network }: { network: SocialKey }): ReactNode {
  switch (network) {
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="size-4">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      )
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4L15.8 12z" />
        </svg>
      )
    case "telegram":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
          <path d="M21.9 3.4 18.7 19c-.2 1-.9 1.3-1.9.8l-5.2-3.8-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.3L18 5.7c.4-.4-.1-.6-.7-.2L6 12.5l-5.1-1.6c-1.1-.3-1.1-1.1.2-1.6L20.5 1.8c1-.3 1.8.2 1.4 1.6z" />
        </svg>
      )
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
          <path d="M16.6 2h-3v13.1a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V9.3a6 6 0 1 0 5 5.92V8.6a7.2 7.2 0 0 0 4.2 1.35V6.9a4.2 4.2 0 0 1-4.2-4.2z" />
        </svg>
      )
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
          <path d="M13.5 21v-8h2.8l.4-3.2h-3.2V7.7c0-.9.3-1.6 1.7-1.6h1.7V3.2c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.4v2.3H7.2V13H10v8z" />
        </svg>
      )
  }
}

export function SocialLinks({
  socials,
  className,
  size = "md",
}: {
  socials: SiteSettings["socials"]
  className?: string
  size?: "sm" | "md"
}) {
  const active = SOCIAL_KEYS.filter((key) => socials[key])
  if (active.length === 0) return null
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {active.map((key) => (
        <li key={key}>
          <a
            href={socials[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={SOCIAL_LABELS[key]}
            title={SOCIAL_LABELS[key]}
            className={cn(
              "inline-flex items-center justify-center rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface-variant shadow-xs transition-[color,background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none motion-reduce:transform-none",
              size === "sm" ? "size-8" : "size-9"
            )}
          >
            <BrandIcon network={key} />
          </a>
        </li>
      ))}
    </ul>
  )
}
