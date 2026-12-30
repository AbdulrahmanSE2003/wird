import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { AdminShell } from "@/components/admin/admin-shell"
import { getAdminSession } from "@/lib/admin/auth"

export const dynamic = "force-dynamic"

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  return <AdminShell email={session.email}>{children}</AdminShell>
}
