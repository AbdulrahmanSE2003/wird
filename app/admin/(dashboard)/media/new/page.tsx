import { redirect } from "next/navigation"

export default function NewMediaPage() {
  redirect("/admin/media?new=1")
}
