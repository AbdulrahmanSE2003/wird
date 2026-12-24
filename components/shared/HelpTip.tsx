"use client"

import { useState } from "react"
import { CircleHelp } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function HelpTip({
  label,
  children,
}: {
  label: string
  children: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon-xs"
          variant="ghost"
          aria-label={`شرح ${label}`}
          onClick={(event) => {
            event.preventDefault()
            setOpen((value) => !value)
          }}
          className="text-muted-foreground hover:text-foreground"
        >
          <CircleHelp aria-hidden="true" className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent
        sideOffset={6}
        className="max-w-64 text-right leading-5"
        dir="rtl"
      >
        {children}
      </TooltipContent>
    </Tooltip>
  )
}
