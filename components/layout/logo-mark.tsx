"use client"
import Image from "next/image"

import LogoLight from "@/public/images/logo.jpeg"
import LogoDark from "@/public/images/logo-dark.jpeg"
import Link from "next/link"

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 rounded-md focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
    >
      <span
        className={`relative inline-flex shrink-0 items-center justify-center rounded-md dark:hidden ${className}`}
        aria-hidden="true"
      >
        <Image
          src={LogoLight}
          alt="app-logo"
          fill
          className={`rounded-md object-cover shadow-sm dark:border`}
        />
      </span>
      <span
        className={`relative hidden shrink-0 items-center justify-center rounded-md dark:block ${className}`}
        aria-hidden="true"
      >
        <Image
          src={LogoDark}
          alt="app-logo"
          fill
          className={`rounded-md object-cover shadow-sm dark:border`}
        />
      </span>

      {/* <span className="text-2xl leading-tight font-semibold text-on-surface">
        وِرْد
      </span> */}
    </Link>
  )
}
