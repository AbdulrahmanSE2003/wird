"use client"

import { usePathname } from "next/navigation"
import { Megaphone } from "lucide-react"
import { useEffect, useRef, useState } from "react"

export function AnnouncementBar({ text }: { text: string }) {
  const pathname = usePathname()
  const announcement = text.trim()
  const viewportRef = useRef<HTMLDivElement>(null)
  const itemRef = useRef<HTMLSpanElement>(null)
  const [marquee, setMarquee] = useState({ copies: 16, duration: 60 })

  useEffect(() => {
    const viewport = viewportRef.current
    const item = itemRef.current
    if (!viewport || !item || !announcement || pathname.startsWith("/admin"))
      return

    const measure = () => {
      const width = item.getBoundingClientRect().width
      if (!width) return
      const copies = Math.ceil(viewport.clientWidth / width) + 1
      const duration = (width * copies) / 26
      setMarquee((current) =>
        current.copies === copies && Math.abs(current.duration - duration) < 0.1
          ? current
          : { copies, duration }
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(item)
    measure()
    return () => observer.disconnect()
  }, [announcement, pathname])

  if (!announcement || pathname.startsWith("/admin")) return null

  return (
    <section
      aria-label="إعلان الموقع"
      className="wird-marquee sticky top-0 z-50 overflow-hidden border-b border-primary/20 bg-primary-container"
    >
      <p className="sr-only">{announcement}</p>
      <div ref={viewportRef} dir="ltr" className="overflow-hidden">
        <div
          aria-hidden="true"
          className="wird-marquee-track flex w-max"
          dir="ltr"
          style={{ animationDuration: `${marquee.duration}s` }}
        >
          {[0, 1].map((groupIndex) => (
            <div
              key={groupIndex}
              data-marquee-group=""
              className="flex shrink-0 items-center"
            >
              {Array.from({ length: marquee.copies }).map((_, index) => (
                <span
                  key={index}
                  ref={groupIndex === 0 && index === 0 ? itemRef : undefined}
                  dir="rtl"
                  className="wird-marquee-item inline-flex min-w-40 shrink-0 items-center justify-center gap-2 px-5 py-2.5 text-xs leading-5 font-medium whitespace-nowrap text-on-primary-container sm:text-sm"
                >
                  <Megaphone className="size-4 shrink-0" />
                  <span>{announcement}</span>
                  {/*<span className="size-1.5 shrink-0 rounded-full bg-primary" />*/}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
