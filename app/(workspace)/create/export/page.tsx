import ExportEditor from "@/components/creation/ExportEditor"
import { CreationDataError, StepIntroduction } from "@/components/creation/placeholder-ui"
import { getCreationPageData } from "@/lib/creation/page-data"
type Props = { searchParams: Promise<{ reciterId?: string; chapterId?: string; from?: string; to?: string }> }
export default async function ExportPage({ searchParams }: Props) {
  const recitation = await getCreationPageData(searchParams)
  return <><StepIntroduction number="04" title="مراجعة وتصدير" description="راجع مقطعك ثم صدّره على جهازك." />{recitation ? <ExportEditor recitation={recitation} /> : <CreationDataError />}</>
}
