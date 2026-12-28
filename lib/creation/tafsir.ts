import type { RecitationData, TafsirData } from "./types"

export function matchesTafsir(
  tafsir: TafsirData | null | undefined,
  recitation: RecitationData
): tafsir is TafsirData {
  return (
    !!tafsir &&
    tafsir.resourceId === 16 &&
    tafsir.chapterId === recitation.chapterId &&
    tafsir.from === recitation.from &&
    tafsir.to === recitation.to &&
    tafsir.verses.length === recitation.verses.length &&
    tafsir.verses.every(
      (verse, index) =>
        verse.verseNumber === recitation.from + index && !!verse.text.trim()
    )
  )
}

/** Convert upstream markup to inert text, retaining all the source's words. */
export function tafsirPlainText(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html")
  doc.querySelectorAll("script,style,template").forEach((node) => node.remove())
  doc
    .querySelectorAll("br,p,div,li,h1,h2,h3,h4,h5,h6")
    .forEach((node) => node.append(" "))
  return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim()
}
