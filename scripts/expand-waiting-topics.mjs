import { readFile, writeFile } from "node:fs/promises"
import dns from "node:dns"
import { neon } from "@neondatabase/serverless"

// Selection is deliberately restricted to source-graded sahih hadiths with
// Bukhari/Muslim attribution and numbered source references. Text is unaltered.
dns.setDefaultResultOrder("ipv4first")
const existing = process.env.WAITING_TOPICS_SNAPSHOT
  ? JSON.parse(await readFile(process.env.WAITING_TOPICS_SNAPSHOT, "utf8"))
  : await neon(process.env.DATABASE_URL)`SELECT id, title, body FROM wird.waiting_topics`
const base = "https://hadeethenc.com/api/v1"
const categories = [["1", "القرآن وعلومه"], ["3", "الإيمان والعقيدة"], ["5", "الفضائل والآداب"], ["7", "السيرة والتاريخ"], ["4", "العبادات والمعاملات"], ["6", "الدعوة والنصيحة"]]
const seenIds = new Set(existing.map((item) => item.id))
const normalize = (text) => text.normalize("NFKD").replace(/[\p{M}\p{P}\p{S}\u0640]/gu, "").replace(/[أإآٱ]/g, "ا").replace(/\s+/g, "").toLowerCase()
const seenTitles = new Set(existing.map((item) => normalize(item.title)).filter(Boolean))
const seenBodies = new Set(existing.map((item) => normalize(item.body)).filter(Boolean))
const topics = []
async function get(path) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(20000) })
      if (response.ok) return await response.json()
      if (response.status !== 429 && response.status < 500) throw new Error(`HTTP ${response.status}`)
    } catch (error) { if (attempt === 4) throw error }
    await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
  }
  throw new Error(`Source unavailable: ${path}`)
}
function suitable(h) {
  const fields = [h.title, h.hadeeth, h.explanation, h.attribution, h.grade, h.reference]
  if (fields.some((value) => typeof value !== "string" || !value.trim())) return false
  if (h.grade.trim() !== "صحيح" || h.explanation.trim().split(/\s+/).length < 110) return false
  if (h.title.length > 300 || h.hadeeth.length > 4000 || h.explanation.length > 15000 || h.attribution.length > 120 || h.reference.length > 4000) return false
  const bukhari = /(?:^|[،\n])\s*صحيح البخاري[^،\n]*\(\s*\d+\s*\)/.test(h.reference)
  const muslim = /(?:^|[،\n])\s*صحيح مسلم[^،\n]*\(\s*\d+\s*\)/.test(h.reference)
  if (h.attribution === "متفق عليه" ? !(bukhari && muslim) : h.attribution === "رواه البخاري" ? !bukhari : h.attribution === "رواه مسلم" ? !muslim : true) return false
  return true
}
if (process.env.WAITING_TOPICS_DRAFT) {
  const draft = JSON.parse(await readFile(process.env.WAITING_TOPICS_DRAFT, "utf8"))
  for (const topic of draft) {
    const title = normalize(topic.title)
    const body = normalize(topic.body)
    if (seenIds.has(topic.id) || seenTitles.has(title) || seenBodies.has(body) || !suitable({ ...topic, hadeeth: topic.body })) continue
    topics.push(topic)
    seenIds.add(topic.id); seenTitles.add(title); seenBodies.add(body)
  }
}
for (const [id, category] of categories) {
  let accepted = topics.filter((topic) => topic.category === category).length
  let page = 1
  while (accepted < 40 && topics.length < 200) {
    const list = await get(`/hadeeths/list/?language=ar&category_id=${id}&per_page=100&page=${page}`)
    if (!Array.isArray(list.data) || !list.data.length) break
    const ids = list.data.map((item) => String(item.id)).filter((item) => /^\d+$/.test(item) && !seenIds.has(`hadeethenc-${item}`))
    for (let offset = 0; offset < ids.length && accepted < 40 && topics.length < 200; offset += 20) {
      const chunk = ids.slice(offset, offset + 20)
      const data = await get(`/hadeeths/multiple/?language=ar&ids=${chunk.join(",")}`)
      if (!Array.isArray(data)) throw new Error("Unexpected source response")
      for (const h of data) {
        const key = `hadeethenc-${h.id}`
        const title = normalize(h.title ?? "")
        const body = normalize(h.hadeeth ?? "")
        if (seenIds.has(key) || seenTitles.has(title) || seenBodies.has(body) || !suitable(h)) continue
        topics.push({ id: key, category, title: h.title, body: h.hadeeth, explanation: h.explanation, attribution: h.attribution, grade: h.grade, reference: h.reference, sourceName: "موسوعة الأحاديث النبوية", sourceUrl: `https://hadeethenc.com/ar/browse/hadith/${h.id}` })
        seenIds.add(key); seenTitles.add(title); seenBodies.add(body)
        accepted++
        if (accepted === 40 || topics.length === 200) break
      }
    }
    console.log(`${category}: ${accepted} (scanned page ${page})`)
    if (page >= Number(list.meta?.last_page ?? page) || page >= 12) break
    page++
  }
  if (topics.length === 200) break
}
if (topics.length !== 200) throw new Error(`Only ${topics.length} eligible unique topics found; no data was imported`)
const stats = { count: topics.length, averageExplanationWords: Math.round(topics.reduce((sum, x) => sum + x.explanation.trim().split(/\s+/).length, 0) / topics.length), categories: Object.fromEntries(categories.map(([, label]) => [label, topics.filter((item) => item.category === label).length])) }
await writeFile("db/waiting-topics-expansion-200.json", JSON.stringify(topics, null, 2) + "\n")
console.log(JSON.stringify(stats))
