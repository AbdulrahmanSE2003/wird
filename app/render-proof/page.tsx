"use client"
import { useState } from "react"
import {
  DEFAULT_TEXT,
  DEFAULT_VIDEO,
  type Composition,
  type Ratio,
} from "@/lib/creation/types"
import { Button } from "@/components/ui/button"
export default function RenderProof() {
  const [message, setMessage] = useState("ready")
  const [url, setUrl] = useState("")
  const [asset, setAsset] = useState("image-islamic-dark_mushaf")
  const [ratio, setRatio] = useState<Ratio>("9:16")
  const [text, setText] = useState(true)
  const [watermark, setWatermark] = useState(true)
  async function run() {
    try {
      setMessage("loading")
      const config: Composition = {
        recitation: {
          reciterId: 2,
          chapterId: 1,
          chapterName: "الفاتحة",
          from: 1,
          to: 1,
          audioUrl: "/render-proof-long.mp3",
          startMs: 1000,
          endMs: 3000,
          verses: [
            {
              verseNumber: 1,
              text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
              fromMs: 1000,
              toMs: 3000,
            },
          ],
        },
        video: { ...DEFAULT_VIDEO, assetId: asset, ratio },
        text: { ...DEFAULT_TEXT, enabled: text, watermark },
      }
      const { createRenderJob } =
        await import("@/lib/creation/rendering/render")
      const job = createRenderJob(config, ({ stage, fraction }) =>
        setMessage(`${stage} ${fraction ?? ""}`)
      )
      const blob = await job.promise
      setUrl(URL.createObjectURL(blob))
      setMessage(`done ${blob.size}`)
    } catch (e) {
      setMessage(`error ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  return (
    <main>
      <label>
        asset
        <select value={asset} onChange={(e) => setAsset(e.target.value)}>
          <option value="image-islamic-dark_mushaf">image</option>
          <option value="video-peace-cloudy_mountain">video</option>
        </select>
      </label>
      <label>
        ratio
        <select
          value={ratio}
          onChange={(e) => setRatio(e.target.value as Ratio)}
        >
          <option>9:16</option>
          <option>16:9</option>
          <option>1:1</option>
        </select>
      </label>
      <label>
        text
        <input
          type="checkbox"
          checked={text}
          onChange={(e) => setText(e.target.checked)}
        />
      </label>
      <label>
        watermark
        <input
          type="checkbox"
          checked={watermark}
          onChange={(e) => setWatermark(e.target.checked)}
        />
      </label>
      <Button onClick={run}>تنفيذ الإثبات</Button>
      <p>{message}</p>
      {url && (
        <>
          <video controls src={url} />
          <a href={url} download="wird-offset-proof.mp4">
            Download proof
          </a>
        </>
      )}
    </main>
  )
}
