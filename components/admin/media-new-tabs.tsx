"use client"

import { Link2, UploadCloud } from "lucide-react"
import { MediaUploadForm } from "@/components/admin/media-upload-form"
import { ExternalMediaForm } from "@/components/admin/external-media-form"
import type { AdminCategory } from "@/lib/admin/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function MediaNewTabs({
  categories,
  onDone,
}: {
  categories: AdminCategory[]
  onDone: (message: string) => void
}) {
  return (
    <Tabs defaultValue="upload" className="min-h-0 flex-1 gap-0">
      <div className="shrink-0 border-b border-outline-variant px-5 py-3 sm:px-6">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="upload">
            <UploadCloud aria-hidden="true" />
            رفع ملف
          </TabsTrigger>
          <TabsTrigger value="url">
            <Link2 aria-hidden="true" />
            رابط خارجي
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent
        value="upload"
        className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6"
      >
        <MediaUploadForm
          categories={categories}
          onSuccess={() => onDone("تم رفع الوسيط وإضافته للمكتبة.")}
        />
      </TabsContent>
      <TabsContent
        value="url"
        className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6"
      >
        <ExternalMediaForm categories={categories} onSuccess={onDone} />
      </TabsContent>
    </Tabs>
  )
}
