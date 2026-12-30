"use client"

import { useActionState } from "react"
import { LockKeyhole, Mail } from "lucide-react"
import { loginAction, type LoginState } from "@/lib/admin/auth-actions"
import { AlertToast } from "@/components/shared/alert-toast"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/admin/submit-button"

const initialState: LoginState = {}

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, initialState)
  return (
    <form action={action} className="space-y-5">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <AlertToast message={state.error ?? ""} variant="error" />
      <div className="space-y-2">
        <Label htmlFor="admin-email">البريد الإلكتروني</Label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="admin-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="username"
            placeholder="admin@wird.app"
            required
            maxLength={254}
            className="pr-9 text-left"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="admin-password">كلمة المرور</Label>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="admin-password"
            name="password"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            placeholder="••••••••••••"
            required
            maxLength={512}
            className="pr-9 text-left"
          />
        </div>
      </div>
      <SubmitButton className="h-11 w-full" size="lg" pendingLabel="جارٍ التحقق...">
        دخول آمن إلى اللوحة
      </SubmitButton>
      <p className="text-center text-xs leading-5 text-muted-foreground">
        محمي بجلسة موقّعة، وتشفير كلمة المرور، وحد لمحاولات الدخول.
      </p>
    </form>
  )
}
