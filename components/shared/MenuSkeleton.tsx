import { Label } from "../ui/label"

const MenuSkeleton = ({ label = "جاري التحميل..." }: { label?: string }) => {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="surah-select">{label}</Label>
      <div className={`h-10 w-full animate-pulse rounded-lg bg-accent`} />
    </div>
  )
}

export default MenuSkeleton
