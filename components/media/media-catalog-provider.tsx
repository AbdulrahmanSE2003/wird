"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react"
import {
  LOCAL_IMAGE_ID,
  setMediaCatalog,
  type MediaAsset,
  type MediaCategoryRecord,
  type MediaCatalog,
} from "@/lib/creation/assets"
import { useProgressStore } from "@/lib/store/progress"

const CatalogContext = createContext<MediaCatalog>({
  assets: [],
  categories: [],
})

export function MediaCatalogProvider({
  catalog,
  children,
}: {
  catalog: MediaCatalog
  children: ReactNode
}) {
  setMediaCatalog(catalog.assets, catalog.categories)
  const stableCatalog = useMemo(
    () => ({ assets: catalog.assets, categories: catalog.categories }),
    [catalog]
  )

  const hydrated = useProgressStore((state) => state.hydrated)
  const assetId = useProgressStore((state) => state.video.assetId)

  useEffect(() => {
    if (!hydrated || !stableCatalog.assets.length) return
    if (assetId === LOCAL_IMAGE_ID) return
    if (stableCatalog.assets.some((asset) => asset.id === assetId)) return
    const fallback =
      stableCatalog.assets.find((asset) => asset.type === "image")?.id ??
      stableCatalog.assets[0]?.id
    if (fallback) useProgressStore.getState().setVideo({ assetId: fallback })
  }, [hydrated, assetId, stableCatalog])

  return (
    <CatalogContext.Provider value={stableCatalog}>
      {children}
    </CatalogContext.Provider>
  )
}

export function useMediaCatalog(): {
  assets: MediaAsset[]
  categories: MediaCategoryRecord[]
} {
  return useContext(CatalogContext)
}
