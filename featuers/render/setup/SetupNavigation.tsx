"use client"
import { Button } from "@/components/ui/button"

import {
  createContext,
  useContext,
  useState,
  useTransition,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import MenuSkeleton from "@/components/shared/MenuSkeleton"

type Scope = "reciter" | "chapter" | "retry"
type Navigation = {
  scope: Scope | null
  navigate: (scope: Scope, action: () => void) => void
}
const NavigationContext = createContext<Navigation>({
  scope: null,
  navigate: (_, action) => action(),
})

export function SetupNavigation({ children }: { children: ReactNode }) {
  const [pending, startTransition] = useTransition()
  const [scope, setScope] = useState<Scope | null>(null)
  const navigate = (nextScope: Scope, action: () => void) => {
    setScope(nextScope)
    startTransition(action)
  }
  return (
    <NavigationContext.Provider
      value={{ scope: pending ? scope : null, navigate }}
    >
      {children}
    </NavigationContext.Provider>
  )
}

export function useSetupNavigation() {
  return useContext(NavigationContext)
}

export function SetupSection({
  section,
  children,
}: {
  section: "reciter" | "chapter"
  children: ReactNode
}) {
  const { scope } = useSetupNavigation()
  const loading =
    scope === "retry" ||
    scope === "reciter" ||
    (scope === "chapter" && section === "chapter")
  return loading ? (
    <div role="status" aria-label="جارٍ تحميل الاختيار">
      <MenuSkeleton label={section === "reciter" ? "القارئ" : "السورة"} />
    </div>
  ) : (
    children
  )
}

export function SetupRetry() {
  const { navigate } = useSetupNavigation()
  const router = useRouter()
  return (
    <Button
      variant="link"
      type="button"
      className="mt-2 block p-0 underline"
      onClick={() => navigate("retry", () => router.refresh())}
    >
      إعادة المحاولة
    </Button>
  )
}
