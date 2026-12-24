import type { RecitationData } from "./types"

export function creationFilename(recitation: RecitationData) {
  return `سورة ${recitation.chapterName} - منصة ورد - ${recitation.reciterName || "القارئ"} - الآيات ${recitation.from}-${recitation.to}.mp4`.replace(
    /[\\/:*?"<>|\u0000-\u001f]/g,
    "-"
  )
}
