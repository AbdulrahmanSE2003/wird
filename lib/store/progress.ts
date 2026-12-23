import { create } from "zustand"
import { persist } from "zustand/middleware"
import { DEFAULT_TEXT, DEFAULT_VIDEO, type TextSettings, type VideoSettings } from "@/lib/creation/types"

export type Selection = { reciterId: string; chapterId: string; from: number; to: number }
type Progress = {
  selection: Selection | null
  hydrated: boolean
  recitationReady: boolean
  video: VideoSettings
  text: TextSettings
  saveSelection: (selection: Selection) => void
  setRecitationReady: (ready: boolean) => void
  setHydrated: () => void
  setVideo: (changes: Partial<VideoSettings>) => void
  setText: (changes: Partial<TextSettings>) => void
}

export const useProgressStore = create<Progress>()(persist((set) => ({
  selection: null,
  hydrated: false,
  recitationReady: false,
  video: DEFAULT_VIDEO,
  text: DEFAULT_TEXT,
  saveSelection: (selection) => set((state) => ({
    selection,
    recitationReady: state.selection && Object.keys(selection).every((key) => selection[key as keyof Selection] === state.selection?.[key as keyof Selection]) ? state.recitationReady : false,
  })),
  setRecitationReady: (recitationReady) => set({ recitationReady }),
  setHydrated: () => set({ hydrated: true }),
  setVideo: (changes) => set((state) => ({ video: { ...state.video, ...changes } })),
  setText: (changes) => set((state) => ({ text: { ...state.text, ...changes } })),
}), {
  name: "wird-progress-v1",
  skipHydration: true,
  partialize: (state) => ({ selection: state.selection, video: state.video, text: state.text }),
  merge: (persisted, current) => {
    const saved = persisted as Partial<Pick<Progress, "selection" | "video" | "text">> | undefined
    return { ...current, selection: saved?.selection ?? null, video: { ...DEFAULT_VIDEO, ...saved?.video }, text: { ...DEFAULT_TEXT, ...saved?.text } }
  },
}))
