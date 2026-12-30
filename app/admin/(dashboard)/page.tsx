import Link from "next/link"
import {
  BookHeart,
  Film,
  ImageIcon,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Upload,
  Video,
} from "lucide-react"
import { dbConfigured, getSql } from "@/lib/db"
import { getSyncFreshness } from "@/lib/quran-foundation/sync"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatNumber } from "@/lib/format"

export const dynamic = "force-dynamic"

type TopicStats = { total: number; active: number }
type MediaStats = {
  total: number
  active: number
  images: number
  videos: number
  uploaded: number
  uploading: number
}

async function loadOverview() {
  if (!dbConfigured()) return null
  const sql = getSql()
  try {
    const [topics, media, latestTopics, sync] = await Promise.all([
      sql`
        SELECT count(*)::int AS total,
               count(*) FILTER (WHERE is_active)::int AS active
        FROM wird.waiting_topics
      `,
      sql`
        SELECT count(*)::int AS total,
               count(*) FILTER (WHERE is_active AND status = 'ready')::int AS active,
               count(*) FILTER (WHERE type = 'image')::int AS images,
               count(*) FILTER (WHERE type = 'video')::int AS videos,
               count(*) FILTER (WHERE source_kind = 'upload')::int AS uploaded,
               count(*) FILTER (WHERE status = 'uploading')::int AS uploading
        FROM wird.media_assets
      `,
      sql`
        SELECT id, title, category, is_active, updated_at
        FROM wird.waiting_topics
        ORDER BY updated_at DESC
        LIMIT 20
      `,
      getSyncFreshness().catch(() => null),
    ])
    return {
      topics: (topics[0] ?? { total: 0, active: 0 }) as TopicStats,
      media: (media[0] ?? {
        total: 0,
        active: 0,
        images: 0,
        videos: 0,
        uploaded: 0,
        uploading: 0,
      }) as MediaStats,
      latestTopics: latestTopics as Array<{
        id: string
        title: string
        category: string
        is_active: boolean
        updated_at: string
      }>,
      sync,
    }
  } catch (error) {
    console.warn(
      "Could not load admin overview",
      error instanceof Error ? error.message : "unknown error"
    )
    return null
  }
}

const quickActions = [
  {
    href: "/admin/topics?new=1",
    label: "إضافة موضوع لزاد الانتظار",
    icon: Plus,
  },
  { href: "/admin/media?new=1", label: "رفع صورة أو فيديو", icon: Upload },
  { href: "/admin/settings", label: "تعديل بيانات التواصل", icon: Settings },
]

export default async function AdminOverviewPage() {
  const data = await loadOverview()
  const stats = [
    {
      label: "موضوعات زاد الانتظار",
      value: data?.topics.total ?? 0,
      hint: `${data?.topics.active ?? 0} نشط`,
      href: "/admin/topics",
      icon: BookHeart,
    },
    {
      label: "إجمالي الوسائط",
      value: data?.media.total ?? 0,
      hint: `${data?.media.active ?? 0} ظاهر في المكتبة`,
      href: "/admin/media",
      icon: Film,
    },
    {
      label: "صور",
      value: data?.media.images ?? 0,
      hint: `${data?.media.videos ?? 0} فيديو`,
      href: "/admin/media?type=image",
      icon: ImageIcon,
    },
    {
      label: "ملفات مرفوعة للوحة",
      value: data?.media.uploaded ?? 0,
      hint: data?.media.uploading
        ? `${data.media.uploading} رفع غير مكتمل`
        : "محتوى محفوظ بأمان",
      href: "/admin/media?source=upload",
      icon: Video,
    },
  ]

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold text-primary">مرحبًا بك</p>
        <h1 className="text-2xl font-bold sm:text-3xl">نظرة عامة على المنصة</h1>
        <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
          تحكم كامل في محتوى «زاد الانتظار»، ومكتبة الصور والفيديوهات، وبيانات
          التواصل الظاهرة على الموقع.
        </p>
      </header>

      {!data ? (
        <Card className="gap-0 rounded-2xl border-destructive/30 py-5 ring-0">
          <CardContent role="alert" className="px-5 text-sm leading-7">
            تعذر الاتصال بقاعدة البيانات. تأكد من إعداد{" "}
            <code dir="ltr">DATABASE_URL</code> وتشغيل الترحيلات.
          </CardContent>
        </Card>
      ) : (
        <>
          <section
            aria-label="إحصائيات المحتوى"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <Link
                  key={stat.label}
                  href={stat.href}
                  className="group block rounded-2xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
                >
                  <Card className="h-full gap-0 rounded-2xl border border-outline-variant py-5 shadow-none ring-0 transition-[border-color,box-shadow] group-hover:border-primary/50 group-hover:shadow-[0_18px_40px_-30px_rgba(43,39,32,0.5)]">
                    <CardContent className="space-y-3 px-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-muted-foreground">
                          {stat.label}
                        </span>
                        <span className="flex size-9 items-center justify-center rounded-xl bg-primary-container text-primary">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                      </div>
                      <div>
                        <p className="text-3xl font-bold tabular-nums">
                          {formatNumber(stat.value)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {stat.hint}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="flex h-152 flex-col gap-0 overflow-hidden rounded-2xl border border-outline-variant py-0 shadow-none ring-0 lg:col-span-2">
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-outline-variant px-5 py-4">
                <div>
                  <h2 className="font-semibold">آخر الموضوعات المضافة</h2>
                  <p className="text-xs text-muted-foreground">
                    أحدث ٢٠ تعديلًا على زاد الانتظار
                  </p>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/admin/topics">عرض الكل</Link>
                </Button>
              </div>
              {data.latestTopics.length ? (
                <CardContent
                  className="min-h-0 flex-1 overflow-y-auto px-0 py-0"
                  data-lenis-prevent=""
                >
                  <ul className="divide-y divide-outline-variant">
                    {data.latestTopics.map((topic) => (
                      <li key={topic.id}>
                        <Link
                          href={`/admin/topics?view=${encodeURIComponent(topic.id)}`}
                          className="flex items-start justify-between gap-4 px-5 py-3 transition-colors hover:bg-secondary/50 hover:text-primary"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {topic.title}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {topic.category}
                            </p>
                          </div>
                          <Badge
                            variant={topic.is_active ? "secondary" : "outline"}
                            className="shrink-0"
                          >
                            {topic.is_active ? "نشط" : "مخفي"}
                          </Badge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              ) : (
                <div className="flex flex-1 items-center justify-center p-6">
                  <p className="w-full rounded-lg border border-dashed border-outline-variant p-6 text-center text-sm text-muted-foreground">
                    لا توجد موضوعات بعد.
                  </p>
                </div>
              )}
            </Card>

            <div className="space-y-6">
              <Card className="gap-0 rounded-2xl border border-outline-variant p-5 shadow-none ring-0">
                <h2 className="mb-3 font-semibold">إجراءات سريعة</h2>
                <div className="space-y-2">
                  {quickActions.map((action) => {
                    const Icon = action.icon
                    return (
                      <Button
                        key={action.href}
                        asChild
                        variant="outline"
                        className="h-auto w-full justify-start gap-3 rounded-xl border-outline-variant bg-transparent px-3 py-2.5 text-sm font-medium shadow-none hover:border-primary/50 hover:bg-secondary"
                      >
                        <Link href={action.href}>
                          <span className="flex size-8 items-center justify-center rounded-lg bg-primary-container text-primary">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          {action.label}
                        </Link>
                      </Button>
                    )
                  })}
                </div>
              </Card>

              <Card className="gap-0 rounded-2xl border border-outline-variant p-5 shadow-none ring-0">
                <h2 className="mb-3 flex items-center gap-2 font-semibold">
                  <RefreshCw
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  حالة مزامنة القرآن
                </h2>
                {data.sync ? (
                  <div className="space-y-2 text-xs leading-6 text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <Badge
                        variant={
                          data.sync.isStale ? "destructive" : "secondary"
                        }
                      >
                        {data.sync.isStale ? "تحتاج تحديث" : "حديثة"}
                      </Badge>
                      <span>الحالة: {data.sync.status}</span>
                    </p>
                    <p>
                      آخر نجاح:{" "}
                      {data.sync.lastSuccessAt
                        ? new Intl.DateTimeFormat("ar-EG", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(data.sync.lastSuccessAt))
                        : "غير متوفر"}
                    </p>
                    {data.sync.lastError ? (
                      <p className="text-destructive">
                        آخر خطأ: {data.sync.lastError}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    حالة المزامنة غير متاحة الآن.
                  </p>
                )}
              </Card>

              <Card className="gap-0 rounded-2xl border border-primary/25 bg-primary-container/50 p-5 shadow-none ring-0">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  حماية اللوحة
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs leading-6 text-on-surface-variant">
                  <li>• جلسة موقعة HttpOnly تنتهي تلقائيًا بعد ٨ ساعات.</li>
                  <li>• كلمة المرور محفوظة كبصمة scrypt مع ملح عشوائي.</li>
                  <li>• إيقاف مؤقت بعد ٥ محاولات دخول خاطئة.</li>
                  <li>• كل الإجراءات تتحقق من الجلسة على الخادم.</li>
                </ul>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
