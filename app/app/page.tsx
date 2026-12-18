import MockupPreview from "@/components/layout/MockupPreview"
import HeaderSteps from "@/featuers/render/setup/HeaderSteps"
import ReciterSetup from "@/featuers/render/setup/ReciterSetup"
type pageProps = {
  searchParams: Promise<{ reciterId?: string; chapterId?: string }>
}
const AppPage = async ({ searchParams }: pageProps) => {
  const { reciterId, chapterId } = await searchParams

  console.log(reciterId)

  return (
    <div className={`space-y-4 px-5 pb-5`}>
      <HeaderSteps />

      <div className={`grid gap-10 md:grid-cols-3`}>
        {/* Customize panel */}
        <ReciterSetup reciterId={reciterId ?? ""} chapterId={chapterId ?? ""} />

        {/* Preview */}
        <div
          className={`flex min-h-88 flex-col items-center gap-3 md:col-span-2`}
        >
          <MockupPreview />

          <p className={`paragraph text-xs`}>
            معاينة مباشرة على المقطع العمودي
          </p>
        </div>
      </div>
    </div>
  )
}

export default AppPage
