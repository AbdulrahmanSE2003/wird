"use client"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

import LogoLight from "@/public/images/logo.jpeg"
import LogoDark from "@/public/images/logo-dark.jpeg"

export function LogoMark({
  className = "size-8",
  children,
  href = "/",
}: {
  className?: string
  children?: ReactNode
  href?: string
}) {
  return (
    <Link
      href={href}
      aria-label={children ? undefined : "وِرْد — الصفحة الرئيسية"}
      className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
    >
      <span
        className={`relative inline-flex shrink-0 items-center justify-center rounded-lg dark:hidden ${className}`}
        aria-hidden="true"
      >
        <Image
          src={LogoLight}
          alt=""
          fill
          className="rounded-lg object-cover shadow-sm"
        />
      </span>
      <span
        className={`relative hidden shrink-0 items-center justify-center rounded-lg dark:inline-flex ${className}`}
        aria-hidden="true"
      >
        <Image
          src={LogoDark}
          alt=""
          fill
          className="rounded-lg object-cover shadow-sm dark:border"
        />
      </span>
      {children}
    </Link>
  )
}
