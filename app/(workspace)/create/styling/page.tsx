import { StylingEditor } from "@/components/creation/Editor"
import {
  CreationDataError,
  StepIntroduction,
} from "@/components/creation/placeholder-ui"
import { getCreationPageData } from "@/lib/creation/page-data"

type Props = {
  searchParams: Promise<{
    reciterId?: string
    chapterId?: string
    from?: string
    to?: string
  }>
}
export default async function StylingPage({ searchParams }: Props) {
  const recitation = await getCreationPageData(searchParams)
  return (
    <>
      <StepIntroduction
        number="03"
        title="النص والتنسيق"
        description="خصص مظهر الآيات والعلامة المائية."
      />
      {recitation ? (
        <StylingEditor recitation={recitation} />
      ) : (
        <CreationDataError />
      )}
    </>
  )
}
