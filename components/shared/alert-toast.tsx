"use client"

import { useEffect } from "react"
import { toast } from "sonner"

type AlertToastVariant = "error" | "warning" | "info" | "success"

/**
 * Fires a Sonner notification for server-rendered messages so every alert in
 * the app uses the same toast presentation.
 */
export function AlertToast({
  message,
  variant = "error",
}: {
  message: string
  variant?: AlertToastVariant
}) {
  useEffect(() => {
    if (!message) return
    const id = `alert-${variant}-${message.slice(0, 32)}`
    if (variant === "success") toast.success(message, { id })
    else if (variant === "warning") toast.warning(message, { id })
    else if (variant === "info") toast.info(message, { id })
    else toast.error(message, { id })
  }, [message, variant])

  return null
}
