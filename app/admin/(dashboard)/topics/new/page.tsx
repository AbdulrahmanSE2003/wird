import { redirect } from "next/navigation"

export default function NewTopicPage() {
  redirect("/admin/topics?new=1")
}
