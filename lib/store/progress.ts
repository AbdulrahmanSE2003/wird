import { create } from "zustand"
import { persist } from "zustand/middleware"
import { getAsset } from "@/lib/creation/assets"
import {
  DEFAULT_TEXT,
  DEFAULT_VIDEO,
  type TextSettings,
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
  text: TextSettings
  saveSelection: (selection: Selection) => void
  setRecitationReady: (ready: boolean) => void
  setHydrated: () => void
  reset: () => void
  setVideo: (changes: Partial<VideoSettings>) => void
  setText: (changes: Partial<TextSettings>) => void
}

export const useProgressStore = create<Progress>()(
  persist(
    (set) => ({
      selection: null,
      hydrated: false,
      recitationReady: false,
      video: DEFAULT_VIDEO,
      text: DEFAULT_TEXT,
      saveSelection: (selection) =>
        set((state) => ({
          selection,
          recitationReady:
            state.selection &&
            Object.keys(selection).every(
              (key) =>
                selection[key as keyof Selection] ===
                state.selection?.[key as keyof Selection]
            )
              ? state.recitationReady
              : false,
        })),
      setRecitationReady: (recitationReady) => set({ recitationReady }),
      setHydrated: () => set({ hydrated: true }),
      reset: () =>
        set({
          selection: null,
          recitationReady: false,
          video: DEFAULT_VIDEO,
          text: DEFAULT_TEXT,
        }),
      setVideo: (changes) =>
        set((state) => ({ video: { ...state.video, ...changes } })),
      setText: (changes) =>
        set((state) => ({ text: { ...state.text, ...changes } })),
    }),
    {
      name: "wird-progress-v1",
      skipHydration: true,
      partialize: (state) => ({
        selection: state.selection,
        video: state.video,
        text: state.text,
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
          video,
          text: { ...DEFAULT_TEXT, ...saved?.text },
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
