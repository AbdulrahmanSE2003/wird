import { redirect } from "next/navigation"

type Query = Record<string, string | string[] | undefined>
export default async function CreateEntry({
  searchParams,
}: {
  searchParams: Promise<Query>
}) {
  const query = await searchParams
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") params.set(key, value)
    else if (Array.isArray(value))
      value.forEach((item) => params.append(key, item))
  }
  redirect(`/create/recitation${params.size ? `?${params}` : ""}`)
}
