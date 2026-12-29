import { outputCrf, type Composition } from "../types"
import { validateComposition } from "../validate"
import { endingFadeDuration } from "../visual-effects"
import { captionSchedule } from "../captions"

type Progress = { stage: string; fraction?: number }
type Overlay = { data: ArrayBuffer; from: number; to: number }
export function createRenderJob(
  config: Composition,
  onProgress: (value: Progress) => void
) {
  const controller = new AbortController()
  let ffmpeg: import("@ffmpeg/ffmpeg").FFmpeg | null = null
  const overlay = { worker: null as Worker | null }
  let overlayReject: ((error: Error) => void) | null = null
  const cancel = () => {
    controller.abort()
    ffmpeg?.terminate()
    overlay.worker?.terminate()
    overlayReject?.(new Error("تم إلغاء التصدير"))
  }
  const promise = (async () => {
    const { recitation, video, text, tafsir } = config
    const { asset, resolution, duration } = validateComposition(config)
    try {
      onProgress({ stage: "تجهيز أدوات إنشاء الفيديو" })
      const { FFmpeg } = await import("@ffmpeg/ffmpeg")
      if (controller.signal.aborted) throw new Error("تم إلغاء التصدير")
      ffmpeg = new FFmpeg()
      await ffmpeg.load(
        {
          coreURL: "/api/ffmpeg-core/ffmpeg-core.js",
          wasmURL: "/api/ffmpeg-core/ffmpeg-core.wasm",
        },
        { signal: controller.signal }
      )
      onProgress({ stage: "تحميل الخلفية والتلاوة" })
      const [background, audio] = await Promise.all([
        fetch(asset.src, { signal: controller.signal }).then((r) => {
          if (!r.ok) throw new Error("تعذر تحميل الخلفية")
          return r.arrayBuffer()
        }),
        (async () => {
          let response: Response
          try {
            response = await fetch(recitation.audioUrl, {
              signal: controller.signal,
            })
            if (!response.ok) throw new Error("audio")
          } catch {
            response = await fetch(
              `/api/recitations/audio?reciterId=${recitation.reciterId}&chapterId=${recitation.chapterId}`,
              { signal: controller.signal }
            )
          }
          if (!response.ok) throw new Error("تعذر تحميل صوت التلاوة من المصدر")
          return response
        })(),
      ])
      const localExtensions = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      } as const
      const extension =
        config.localImage && asset.src === config.localImage.url
          ? localExtensions[config.localImage.mimeType]
          : asset.src.split(".").pop()?.toLowerCase()
      const backgroundFile = `background.${extension ?? (asset.type === "image" ? "jpg" : "mp4")}`
      await ffmpeg.writeFile(backgroundFile, new Uint8Array(background))
      const audioFile = await ffmpeg.open("recitation.mp3", "w")
      const audioSize = Number(audio.headers.get("content-length"))
      let audioBytes = 0
      onProgress({
        stage: "تحميل صوت التلاوة",
        ...(audioSize > 0 ? { fraction: 0 } : {}),
      })
      try {
        if (audio.body) {
          const reader = audio.body.getReader()
          try {
            while (true) {
              const chunk = await reader.read()
              if (chunk.done) break
              await ffmpeg.write(audioFile, chunk.value, undefined, {
                signal: controller.signal,
              })
              audioBytes += chunk.value.byteLength
              if (audioSize > 0)
                onProgress({
                  stage: "تحميل صوت التلاوة",
                  fraction: Math.min(1, audioBytes / audioSize),
                })
            }
          } finally {
            reader.releaseLock()
          }
        } else {
          await ffmpeg.write(
            audioFile,
            new Uint8Array(await audio.arrayBuffer()),
            undefined,
            { signal: controller.signal }
          )
        }
      } finally {
        await ffmpeg.close(audioFile).catch(() => {})
      }
      const probeStatus = await ffmpeg.ffprobe([
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "json",
        "recitation.mp3",
        "-o",
        "audio-probe.json",
      ])
      if (probeStatus !== 0) throw new Error("تعذر فحص مدة صوت التلاوة")
      const probeRaw = await ffmpeg.readFile("audio-probe.json", "utf8")
      const audioDuration = Number(
        JSON.parse(
          typeof probeRaw === "string"
            ? probeRaw
            : new TextDecoder().decode(probeRaw)
        ).format?.duration
      )
      if (
        !Number.isFinite(audioDuration) ||
        audioDuration + 0.05 < recitation.endMs / 1000
      )
        throw new Error("مدة ملف التلاوة لا تكفي للنطاق المختار")
      onProgress({ stage: "تجهيز النص القرآني" })
      const layers =
        !text.enabled && !text.watermark
          ? { results: [] as Overlay[], watermark: null }
          : await new Promise<{
              results: Overlay[]
              watermark: ArrayBuffer | null
            }>((resolve, reject) => {
              overlayReject = reject
              overlay.worker = new Worker(
                new URL("./overlay.worker.ts", import.meta.url),
                { type: "module" }
              )
              overlay.worker.onerror = () =>
                reject(new Error("تعذر تشغيل عامل تجهيز النص"))
              overlay.worker.onmessage = (event) =>
                event.data.error
                  ? reject(new Error(event.data.error))
                  : resolve(event.data)
              overlay.worker.postMessage({
                width: resolution.width,
                height: resolution.height,
                settings: text,
                verses: recitation.verses.map((verse, index) => ({
                  tafsir: text.tafsirEnabled
                    ? tafsir?.verses[index]?.text
                    : undefined,
                  text:
                    text.font === "uthmani"
                      ? verse.qpcText || verse.text
                      : verse.text,
                  from: Math.max(0, (verse.fromMs - recitation.startMs) / 1000),
                  to: Math.min(
                    duration,
                    (verse.toMs - recitation.startMs) / 1000
                  ),
                })),
              })
            })
      overlay.worker?.terminate()
      overlay.worker = null
      overlayReject = null
      if (controller.signal.aborted) throw new Error("تم إلغاء التصدير")
      const args: string[] = []
      if (asset.type === "video") args.push("-stream_loop", "-1")
      args.push(
        "-an",
        "-t",
        String(duration),
        "-i",
        backgroundFile,
        "-ss",
        String(recitation.startMs / 1000),
        "-t",
        String(duration),
        "-i",
        "recitation.mp3"
      )
      for (let i = 0; i < layers.results.length; i++) {
        await ffmpeg.writeFile(
          `verse${i}.png`,
          new Uint8Array(layers.results[i].data)
        )
        args.push(
          "-loop",
          "1",
          "-framerate",
          "24",
          "-t",
          String(duration),
          "-i",
          `verse${i}.png`
        )
      }
      if (layers.watermark) {
        await ffmpeg.writeFile(
          "watermark.png",
          new Uint8Array(layers.watermark)
        )
        args.push(
          "-loop",
          "1",
          "-framerate",
          "24",
          "-t",
          String(duration),
          "-i",
          "watermark.png"
        )
      }
      const { width, height } = resolution
      const transform =
        video.fit === "cover"
          ? `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}:(iw-ow)*${video.x / 100}:(ih-oh)*${video.y / 100}`
          : `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)*${video.x / 100}:(oh-ih)*${video.y / 100}:black`
      const grade =
        video.filter === "mono"
          ? ",hue=s=0"
          : video.filter === "muted"
            ? ",eq=saturation=0.7"
            : video.filter === "vivid"
              ? ",eq=saturation=1.3"
              : video.filter === "soft"
                ? ",eq=contrast=1.1"
                : ""
      const overlayAmount = (video.overlayOpacity ?? 0) / 100
      const overlayColor = (video.overlayColor ?? "#000000").slice(1)
      const appearance = `${transform},setsar=1${grade}${(video.blur ?? 0) > 0 ? `,boxblur=${video.blur}:1` : ""}${overlayAmount > 0 ? `,drawbox=x=0:y=0:w=iw:h=ih:color=0x${overlayColor}@${overlayAmount}:t=fill` : ""}`
      // Prepare the selected background frames once before repeating them.
      const filters = [
        asset.type === "image"
          ? `[0:v]${appearance},loop=loop=-1:size=1:start=0,setpts=N/(24*TB)[graded]`
          : `[0:v]setpts=PTS-STARTPTS,fps=24,${appearance}[graded]`,
      ]
      const preset = text.preset ?? "verse"
      const schedule = captionSchedule(
        recitation.verses,
        recitation.startMs,
        recitation.endMs,
        preset
      )
      let previous = "graded",
        input = 2
      for (let i = 0; i < layers.results.length; i++, input++) {
        const layer = schedule[i]
        const animated = preset !== "verse"
        const d = layer.transition
        const entry = `min(1\,max(0\,(t-${layer.from})/${d}))`
        if (animated) {
          const scale =
            preset === "zoom"
              ? `,scale=w='trunc(iw*(0.96+0.04*${entry})/2)*2':h='trunc(ih*(0.96+0.04*${entry})/2)*2':eval=frame`
              : ""
          filters.push(
            `[${input}:v]format=rgba,fade=t=in:st=${layer.from}:d=${d}:alpha=1,fade=t=out:st=${layer.fadeOutAt}:d=${d}:alpha=1${scale}[fade${i}]`
          )
        }
        const x = preset === "zoom" ? "(W-w)/2" : "0"
        const y =
          preset === "zoom"
            ? "(H-h)/2"
            : preset === "rise"
              ? `${(24 * width) / 720}*(1-${entry})`
              : "0"
        filters.push(
          `[${previous}][${animated ? `fade${i}` : `${input}:v`}]overlay=x='${x}':y='${y}':shortest=1:enable='gte(t,${layer.from})*lt(t,${layer.visibleTo})'[v${i}]`
        )
        previous = `v${i}`
      }
      if (layers.watermark) {
        filters.push(
          `[${previous}][${input}:v]overlay=0:0:shortest=1[watermarked]`
        )
        previous = "watermarked"
      }
      const fadeDuration = endingFadeDuration(duration)
      const fadeStart = duration - fadeDuration
      filters.push(
        `[${previous}]fade=t=out:st=${fadeStart}:d=${fadeDuration}[finalvideo]`
      )
      filters.push(
        `[1:a]afade=t=out:st=${fadeStart}:d=${fadeDuration}[finalaudio]`
      )
      args.push(
        "-filter_complex",
        filters.join(";"),
        "-map",
        "[finalvideo]",
        "-map",
        "[finalaudio]",
        "-t",
        String(duration),
        "-r",
        "24",
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-crf",
        String(outputCrf(video.compression ?? "balanced")),
        "-b:a",
        "96k",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-shortest",
        "-movflags",
        "+faststart",
        "output.mp4"
      )
      onProgress({ stage: "تجهيز الفيديو والصوت", fraction: 0 })
      ffmpeg.on("progress", ({ time }) => {
        if (Number.isFinite(time))
          onProgress({
            stage: "تجهيز الفيديو والصوت",
            fraction: Math.max(0, Math.min(1, time / (duration * 1_000_000))),
          })
      })
      const status = await ffmpeg.exec(args, -1, { signal: controller.signal })
      if (status !== 0) throw new Error("تعذر ترميز الفيديو")
      onProgress({ stage: "تجهيز ملف MP4" })
      const outputProbe = await ffmpeg.ffprobe([
        "-v",
        "error",
        "-show_entries",
        "format=duration:stream=codec_type,codec_name,width,height,duration",
        "-of",
        "json",
        "output.mp4",
        "-o",
        "output-probe.json",
      ])
      if (outputProbe !== 0) throw new Error("تعذر التحقق من الفيديو الناتج")
      const outputRaw = await ffmpeg.readFile("output-probe.json", "utf8")
      const info = JSON.parse(
        typeof outputRaw === "string"
          ? outputRaw
          : new TextDecoder().decode(outputRaw)
      ) as {
        format?: { duration?: string }
        streams?: Array<{
          codec_type?: string
          codec_name?: string
          width?: number
          height?: number
          duration?: string
        }>
      }
      const videoStream = info.streams?.find(
        (stream) => stream.codec_type === "video"
      )
      const audioStream = info.streams?.find(
        (stream) => stream.codec_type === "audio"
      )
      const outputDuration = Number(info.format?.duration)
      const encodedAudioDuration = Number(audioStream?.duration)
      if (
        videoStream?.codec_name !== "h264" ||
        videoStream.width !== width ||
        videoStream.height !== height ||
        audioStream?.codec_name !== "aac" ||
        !Number.isFinite(outputDuration) ||
        Math.abs(outputDuration - duration) > 0.15 ||
        !Number.isFinite(encodedAudioDuration) ||
        Math.abs(encodedAudioDuration - duration) > 0.15
      )
        throw new Error("الملف الناتج لا يطابق مدة التلاوة أو إعدادات الفيديو")
      const result = await ffmpeg.readFile("output.mp4")
      if (typeof result === "string" || result.length === 0)
        throw new Error("ملف الفيديو الناتج فارغ")
      return new Blob([new Uint8Array(result)], { type: "video/mp4" })
    } finally {
      overlay.worker?.terminate()
      ffmpeg?.terminate()
      overlay.worker = null
      ffmpeg = null
    }
  })()
  return { promise, cancel }
}
