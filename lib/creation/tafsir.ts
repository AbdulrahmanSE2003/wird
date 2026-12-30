import type { RecitationData, TafsirData } from "./types"

export function matchesTafsirSelection(
  tafsir: TafsirData | null | undefined,
  selection: { chapterId: number; from: number; to: number } | null | undefined
): tafsir is TafsirData {
  return (
    !!tafsir &&
    !!selection &&
    tafsir.resourceId === 16 &&
    tafsir.chapterId === selection.chapterId &&
    tafsir.from === selection.from &&
    tafsir.to === selection.to &&
    tafsir.verses.length === selection.to - selection.from + 1 &&
    tafsir.verses.every(
      (verse, index) =>
        verse.verseNumber === selection.from + index && !!verse.text.trim()
    )
  )
}

export function matchesTafsir(
  tafsir: TafsirData | null | undefined,
  recitation: RecitationData
): tafsir is TafsirData {
  return matchesTafsirSelection(tafsir, recitation)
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
