import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { formatNumber } from "@/lib/format"

function pageNumbers(page: number, totalPages: number) {
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1])
  return [...pages]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b)
}

export function AdminPagination({
  basePath,
  searchParams,
  page,
  totalPages,
  className,
}: {
  basePath: string
  searchParams: Record<string, string | undefined>
  page: number
  totalPages: number
  className?: string
}) {
  if (totalPages <= 1) return null

  const hrefFor = (target: number) => {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(searchParams)) {
      if (value && key !== "page" && key !== "saved" && key !== "deleted") {
        params.set(key, value)
      }
    }
    if (target > 1) params.set("page", String(target))
    const query = params.toString()
    return query ? `${basePath}?${query}` : basePath
  }

  const pages = pageNumbers(page, totalPages)

  return (
    <Pagination className={className} aria-label="التنقل بين الصفحات">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={hrefFor(Math.max(1, page - 1))}
            text="السابق"
            aria-label="الصفحة السابقة"
            aria-disabled={page <= 1 ? true : undefined}
            className={page <= 1 ? "pointer-events-none opacity-50" : undefined}
            tabIndex={page <= 1 ? -1 : undefined}
          />
        </PaginationItem>
        {pages.map((value, index) => {
          const gap = index > 0 && value - pages[index - 1] > 1
          return (
            <span key={value} className="contents">
              {gap ? (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : null}
              <PaginationItem>
                <PaginationLink
                  href={hrefFor(value)}
                  isActive={value === page}
                  aria-label={`الصفحة ${value}`}
                >
                  {formatNumber(value)}
                </PaginationLink>
              </PaginationItem>
            </span>
          )
        })}
        <PaginationItem>
          <PaginationNext
            href={hrefFor(Math.min(totalPages, page + 1))}
            text="التالي"
            aria-label="الصفحة التالية"
            aria-disabled={page >= totalPages ? true : undefined}
            className={
              page >= totalPages ? "pointer-events-none opacity-50" : undefined
            }
            tabIndex={page >= totalPages ? -1 : undefined}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
