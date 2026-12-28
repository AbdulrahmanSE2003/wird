import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  getAsset,
  LOCAL_IMAGE_ID,
  type LocalImage,
} from "@/lib/creation/assets"
import {
  DEFAULT_TEXT,
  DEFAULT_VIDEO,
  type TextSettings,
  type TafsirData,
  type VideoSettings,
} from "@/lib/creation/types"

export type Selection = {
  reciterId: string
  chapterId: string
  from: number
  to: number
}
type Progress = {
  selection: Selection | null
  hydrated: boolean
  recitationReady: boolean
  video: VideoSettings
  localImage: LocalImage | null
  tafsir: TafsirData | null
  text: TextSettings
  saveSelection: (selection: Selection) => void
  setRecitationReady: (ready: boolean) => void
  setHydrated: () => void
  reset: () => void
  setVideo: (changes: Partial<VideoSettings>) => void
  setLocalImage: (image: LocalImage, duration: number) => void
  setText: (changes: Partial<TextSettings>) => void
  setTafsir: (tafsir: TafsirData | null) => void
}

export const useProgressStore = create<Progress>()(
  persist(
    (set) => ({
      selection: null,
      hydrated: false,
      recitationReady: false,
      video: DEFAULT_VIDEO,
      localImage: null,
      tafsir: null,
      text: DEFAULT_TEXT,
      saveSelection: (selection) =>
        set((state) => {
          const same =
            !!state.selection &&
            Object.keys(selection).every(
              (key) =>
                selection[key as keyof Selection] ===
                state.selection?.[key as keyof Selection]
            )
          return {
            selection,
            recitationReady: same ? state.recitationReady : false,
            ...(same
              ? {}
              : {
                  tafsir: null,
                  text: { ...state.text, tafsirEnabled: false },
                }),
          }
        }),
      setRecitationReady: (recitationReady) => set({ recitationReady }),
      setHydrated: () => set({ hydrated: true }),
      reset: () =>
        set((state) => {
          if (state.localImage) URL.revokeObjectURL(state.localImage.url)
          return {
            selection: null,
            recitationReady: false,
            video: DEFAULT_VIDEO,
            localImage: null,
            tafsir: null,
            text: DEFAULT_TEXT,
          }
        }),
      setVideo: (changes) =>
        set((state) => {
          const leavingImage =
            changes.assetId && changes.assetId !== LOCAL_IMAGE_ID
          if (leavingImage && state.localImage)
            URL.revokeObjectURL(state.localImage.url)
          return {
            video: { ...state.video, ...changes },
            ...(leavingImage ? { localImage: null } : {}),
          }
        }),
      setLocalImage: (localImage, duration) =>
        set((state) => {
          if (state.localImage) URL.revokeObjectURL(state.localImage.url)
          return {
            localImage,
            video: {
              ...state.video,
              assetId: LOCAL_IMAGE_ID,
              start: 0,
              end: duration,
            },
          }
        }),
      setTafsir: (tafsir) => set({ tafsir }),
      setText: (changes) =>
        set((state) => ({ text: { ...state.text, ...changes } })),
    }),
    {
      name: "wird-progress-v1",
      skipHydration: true,
      partialize: (state) => ({
        selection: state.selection,
        video:
          state.video.assetId === LOCAL_IMAGE_ID
            ? {
                ...state.video,
                assetId: DEFAULT_VIDEO.assetId,
                start: DEFAULT_VIDEO.start,
                end: DEFAULT_VIDEO.end,
              }
            : state.video,
        text: { ...state.text, tafsirEnabled: false },
      }),
      merge: (persisted, current) => {
        const saved = persisted as
          Partial<Pick<Progress, "selection" | "video" | "text">> | undefined
        const legacyIds: Record<string, string> = {
          "cloudy-mountain": "video-peace-cloudy_mountain",
          "dark-forest": "video-peace-dark_forest",
          "dark-sunrise": "video-peace-dark_sunrise",
          "foggy-forest": "video-peace-foggy_forest",
        }
        const savedId = saved?.video?.assetId
        const resolvedId = savedId
          ? (legacyIds[savedId] ?? savedId)
          : DEFAULT_VIDEO.assetId
        const asset = getAsset(resolvedId)
        const video = {
          ...DEFAULT_VIDEO,
          ...saved?.video,
          assetId: asset?.id ?? DEFAULT_VIDEO.assetId,
        }
        if (!asset) {
          video.start = DEFAULT_VIDEO.start
          video.end = DEFAULT_VIDEO.end
        } else if (asset.type === "video" && asset.duration) {
          video.end = Math.min(video.end, asset.duration)
          video.start = Math.max(0, Math.min(video.start, video.end - 0.1))
        }
        return {
          ...current,
          selection: saved?.selection ?? null,
          video:
            current.localImage && current.video.assetId === LOCAL_IMAGE_ID
              ? current.video
              : video,
          text: {
            ...DEFAULT_TEXT,
            ...saved?.text,
            tafsirEnabled: current.tafsir ? current.text.tafsirEnabled : false,
          },
        }
      },
    }
  )
)

/** Clears only this app's saved creation, leaving unrelated browser data intact. */
export function clearCompletedProgress() {
  useProgressStore.getState().reset()
  useProgressStore.persist.clearStorage()
}
