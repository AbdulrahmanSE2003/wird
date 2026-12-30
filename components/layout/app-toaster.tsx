"use client"

import {
  CircleCheck,
  CircleAlert,
  Info,
  TriangleAlert,
  Loader2,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster } from "sonner"

export function AppToaster() {
  const { resolvedTheme } = useTheme()
  return (
    <Toaster
      dir="rtl"
      position="top-center"
      icons={{
        success: <CircleCheck className="size-5 text-primary" />,
        error: <CircleAlert className="size-5 text-destructive" />,
        warning: <TriangleAlert className="size-5 text-primary" />,
        info: <Info className="size-5 text-primary" />,
        loading: <Loader2 className="size-5 animate-spin text-primary" />,
      }}
      toastOptions={{
        classNames: {
          toast: "wird-toast",
          title: "wird-toast-title",
          description: "wird-toast-description",
        },
      }}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  )
}
