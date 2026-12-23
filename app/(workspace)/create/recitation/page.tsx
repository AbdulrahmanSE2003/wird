import { Suspense } from "react"
import MockupPreview from "@/components/layout/MockupPreview"
import ReciterSetup from "@/featuers/render/setup/ReciterSetup"
import SetupLoading from "@/featuers/render/setup/SetupLoading"

type Props = { searchParams: Promise<{ reciterId?: string; chapterId?: string }> }
export default async function RecitationPage({ searchParams }: Props) {
  const { reciterId, chapterId } = await searchParams
  return (
    <>
      <div className="grid gap-8 md:grid-cols-3">
        <Suspense fallback={<SetupLoading />}><ReciterSetup reciterId={reciterId ?? ""} chapterId={chapterId ?? ""} /></Suspense>
        <div className="flex min-h-88 flex-col items-center gap-3 md:col-span-2"><MockupPreview /><p className="paragraph text-xs">معاينة توضيحية لشكل المقطع</p></div>
      </div>
    </>
  )
}
