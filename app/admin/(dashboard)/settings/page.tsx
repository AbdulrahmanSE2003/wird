import { SettingsForm } from "@/components/admin/settings-form"
import { getSiteSettingsForAdmin } from "@/lib/settings/queries"

export const dynamic = "force-dynamic"
export const metadata = { title: "إعدادات الموقع" }

export default async function AdminSettingsPage() {
  const settings = await getSiteSettingsForAdmin()
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold text-primary">هوية الموقع</p>
        <h1 className="mt-1 text-2xl font-bold">إعدادات الموقع والتواصل</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          تحكم في بيانات التواصل وحسابات التواصل الاجتماعي والإعلان الظاهر أعلى الموقع.
        </p>
      </header>
      <SettingsForm settings={settings} />
    </div>
  )
}
