import { VideoEditor } from "@/components/creation/Editor"
import { CreationDataError, StepIntroduction } from "@/components/creation/placeholder-ui"
import { getCreationPageData } from "@/lib/creation/page-data"
type Props = { searchParams: Promise<{ reciterId?: string; chapterId?: string; from?: string; to?: string }> }
export default async function VideoPage({ searchParams }: Props) {
  const recitation = await getCreationPageData(searchParams)
  return <><StepIntroduction number="02" title="إعداد الفيديو" description="اختر الخلفية وأبعاد المقطع وموضعها." />{recitation ? <VideoEditor recitation={recitation} /> : <CreationDataError />}</>
}
