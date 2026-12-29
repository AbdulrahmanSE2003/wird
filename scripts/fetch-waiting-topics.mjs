import { writeFile } from "node:fs/promises"

// Preserve the provider's wording and references; never invent a summary.
const base = "https://hadeethenc.com/api/v1"
const categories = [
  ["1", "القرآن وعلومه"],
  ["3", "الإيمان والعقيدة"],
  ["5", "الفضائل والآداب"],
  ["7", "السيرة والتاريخ"],
]
const seen = new Set()
const topics = []
async function get(path) {
  const response = await fetch(`${base}${path}`)
  if (!response.ok)
    throw new Error(`Source returned ${response.status}: ${path}`)
  return response.json()
}
for (const [id, category] of categories) {
  const list = await get(
    `/hadeeths/list/?language=ar&category_id=${id}&per_page=100`
  )
  let count = 0
  for (const item of list.data) {
    if (seen.has(item.id)) continue
    const hadith = await get(
      `/hadeeths/one/?language=ar&id=${encodeURIComponent(item.id)}`
    )
    if (
      !hadith.hadeeth ||
      !hadith.explanation ||
      !hadith.reference ||
      !hadith.grade ||
      !hadith.attribution
    )
      continue
    if (!/صحيح|حسن/.test(hadith.grade)) continue
    seen.add(item.id)
    topics.push({
      id: `hadeethenc-${hadith.id}`,
      category,
      title: hadith.title,
      body: hadith.hadeeth,
      explanation: hadith.explanation,
      attribution: hadith.attribution,
      grade: hadith.grade,
      reference: hadith.reference,
      sourceName: "موسوعة الأحاديث النبوية",
      sourceUrl: `https://hadeethenc.com/ar/browse/hadith/${hadith.id}`,
    })
    if (++count === 30) break
  }
  console.log(`${category}: ${count}`)
}
if (topics.length < 100 || topics.length > 150)
  throw new Error(`Expected 100–150 unique topics, got ${topics.length}`)
await writeFile(
  "db/waiting-topics.json",
  JSON.stringify(topics, null, 2) + "\n"
)
console.log(`Saved ${topics.length} topics`)
