import { redirect } from "next/navigation"

export default async function EditTopicPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  redirect(`/admin/topics?edit=${encodeURIComponent(id)}`)
}
