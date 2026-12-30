import { redirect } from "next/navigation"

export default async function EditMediaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  redirect(`/admin/media?edit=${encodeURIComponent(id)}`)
}
