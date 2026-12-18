import axios, { type AxiosRequestConfig } from "axios"

const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
const baseURL = typeof window === "undefined" ? `${origin}/api` : "/api"

const api = axios.create({
  baseURL,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
})
export default api
// export async function get<T>(
//   url: string,
//   config?: AxiosRequestConfig
// ): Promise<T> {
//   const { data } = await api.get<T>(url, config)
//   return data
// }
