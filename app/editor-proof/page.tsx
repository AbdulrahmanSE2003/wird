"use client"
import { VideoEditor, StylingEditor } from "@/components/creation/Editor"
import ExportEditor from "@/components/creation/ExportEditor"
import type { RecitationData } from "@/lib/creation/types"
const recitation: RecitationData = {
  reciterId: 2,
  chapterId: 1,
  chapterName: "الفاتحة",
  chapterInfo: {
    versesCount: 7,
    revelationPlace: "makkah",
    revelationOrder: 5,
  },
  from: 1,
  to: 1,
  audioUrl: "/render-proof-long.mp3",
  startMs: 1000,
  endMs: 10000,
  verses: [
    {
      verseNumber: 1,
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      fromMs: 1000,
      toMs: 10000,
    },
  ],
}
export default function EditorProof() {
  return (
    <div>
      <VideoEditor recitation={recitation} />
      <StylingEditor recitation={recitation} />
      <ExportEditor recitation={recitation} />
    </div>
  )
}
