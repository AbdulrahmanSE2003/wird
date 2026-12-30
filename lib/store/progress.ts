import { create } from "zustand"
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware"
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

/** Saved project progress expires two hours after the last edit. */
export const PROGRESS_TTL_MS = 2 * 60 * 60 * 1000

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">

/**
 * Adds a sliding expiry to the persisted progress only.
 * Saved style presets use a separate key and never expire.
 */
export function createExpiringStateStorage(
  storage: StorageLike,
  ttlMs = PROGRESS_TTL_MS,
  now: () => number = Date.now
): StateStorage {
  return {
    getItem(name) {
      const value = storage.getItem(name)
      if (!value) return null
      try {
        const parsed = JSON.parse(value) as { expiresAt?: unknown }
        if (
          typeof parsed?.expiresAt === "number" &&
          parsed.expiresAt <= now()
        ) {
          storage.removeItem(name)
          return null
        }
      } catch {
        // Ignore malformed values here and let persist validate them.
      }
      return value
    },
    setItem(name, value) {
      try {
        const parsed = JSON.parse(value) as Record<string, unknown>
        const timestamp = now()
        storage.setItem(
          name,
          JSON.stringify({
            ...parsed,
            savedAt: timestamp,
            expiresAt: timestamp + ttlMs,
          })
        )
      } catch {
        storage.setItem(name, value)
      }
    },
    removeItem(name) {
      storage.removeItem(name)
    },
  }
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
  setLocalImage: (image: LocalImage) => void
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
          const sameVerses =
            !!state.selection &&
            state.selection.chapterId === selection.chapterId &&
            state.selection.from === selection.from &&
            state.selection.to === selection.to
          return {
            selection,
            recitationReady: same ? state.recitationReady : false,
            ...(sameVerses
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
      setLocalImage: (localImage) =>
        set((state) => {
          if (state.localImage) URL.revokeObjectURL(state.localImage.url)
          return {
            localImage,
            video: {
              ...state.video,
              assetId: LOCAL_IMAGE_ID,
            },
          }
        }),
      setTafsir: (tafsir) => set({ tafsir }),
      setText: (changes) =>
        set((state) => ({ text: { ...state.text, ...changes } })),
    }),
    {
      name: "wird-progress-v1",
      storage: createJSONStorage(() =>
        createExpiringStateStorage(window.localStorage)
      ),
      skipHydration: true,
      partialize: (state) => ({
        selection: state.selection,
        video:
          state.video.assetId === LOCAL_IMAGE_ID
            ? {
                ...state.video,
                assetId: DEFAULT_VIDEO.assetId,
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
        const savedVideo = { ...saved?.video } as Partial<VideoSettings> & {
          start?: number
          end?: number
        }
        delete savedVideo.start
        delete savedVideo.end
        const video = {
          ...DEFAULT_VIDEO,
          ...savedVideo,
          assetId: asset?.id ?? DEFAULT_VIDEO.assetId,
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
