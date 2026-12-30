"use client"

import { useActionState } from "react"
import { AlertToast } from "@/components/shared/alert-toast"
import {
  saveSiteSettingsAction
} from "@/lib/admin/actions"
import { INITIAL_ACTION_STATE,
} from "@/lib/admin/action-state"
import {
  SOCIAL_KEYS,
  SOCIAL_LABELS,
  type SiteSettings,
} from "@/lib/site"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SubmitButton } from "@/components/admin/submit-button"

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-xs text-destructive">{message}</p>
}

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action] = useActionState(
    saveSiteSettingsAction,
    INITIAL_ACTION_STATE
  )
  const errors = state.fieldErrors ?? {}

  return (
    <form action={action} className="space-y-6">
      <AlertToast message={state.error ?? ""} variant="error" />
      <AlertToast message={state.success ?? ""} variant="success" />

      <section className="space-y-5 rounded-2xl border border-outline-variant bg-card p-5 sm:p-6">
        <div>
          <h2 className="font-semibold">بيانات التواصل</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            تظهر في تذييل الموقع وصفحة «تواصل معنا».
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="settings-email">البريد الإلكتروني</Label>
            <Input
              id="settings-email"
              name="contactEmail"
              type="email"
              dir="ltr"
              defaultValue={settings.contactEmail}
              className="text-left"
              placeholder="contact@wird.app"
            />
            <FieldError message={errors.contactEmail} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-phone">رقم الهاتف (اختياري)</Label>
            <Input
              id="settings-phone"
              name="contactPhone"
              type="tel"
              dir="ltr"
              defaultValue={settings.contactPhone}
              className="text-left"
              placeholder="+20 10 0000 0000"
            />
            <FieldError message={errors.contactPhone} />
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="settings-whatsapp">واتساب (اختياري)</Label>
            <Input
              id="settings-whatsapp"
              name="whatsapp"
              dir="ltr"
              defaultValue={settings.whatsapp}
              className="text-left"
              placeholder="+201000000000"
            />
            <p className="text-[11px] text-muted-foreground">
              اكتب الرقم بالصيغة الدولية مع رمز الدولة.
            </p>
            <FieldError message={errors.whatsapp} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-announcement">إعلان أعلى الموقع (اختياري)</Label>
            <Textarea
              id="settings-announcement"
              name="announcement"
              rows={2}
              maxLength={240}
              defaultValue={settings.announcement}
              placeholder="نص قصير يظهر كشريط متحرك أعلى الموقع"
            />
            <p className="text-[11px] leading-5 text-muted-foreground">
              يظهر كشريط متحرك متكرر في جميع صفحات الموقع، بما فيها مساحة إنشاء
              الفيديو.
            </p>
            <FieldError message={errors.announcement} />
          </div>
        </div>
      </section>

      <section className="space-y-5 rounded-2xl border border-outline-variant bg-card p-5 sm:p-6">
        <div>
          <h2 className="font-semibold">حسابات التواصل الاجتماعي</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            روابط كاملة تبدأ بـ https://. اترك الحقل فارغًا لإخفاء الحساب من الموقع.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {SOCIAL_KEYS.map((key) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={`settings-social-${key}`}>{SOCIAL_LABELS[key]}</Label>
              <Input
                id={`settings-social-${key}`}
                name={`social_${key}`}
                type="url"
                dir="ltr"
                defaultValue={settings.socials[key]}
                className="text-left"
                placeholder="https://..."
              />
              <FieldError message={errors[`social_${key}`]} />
            </div>
          ))}
        </div>
      </section>

      <SubmitButton size="lg" pendingLabel="جارٍ حفظ الإعدادات...">
        حفظ الإعدادات
      </SubmitButton>
    </form>
  )
}
