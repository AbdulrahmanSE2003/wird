import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

const HeaderSteps = () => {
  return (
    <header className={`mx-auto my-3 flex-center w-full max-w-lg gap-2 p-3`}>
      <Badge className={`rounded-md p-3 py-3.5`}>1 اختر التلاوة</Badge>
      <Separator orientation="horizontal" className={`max-w-4`} />
      <Badge className={`rounded-md p-3 py-3.5`} variant={"outline"}>
        1 اختر التلاوة
      </Badge>
      <Separator orientation="horizontal" className={`max-w-4`} />
      <Badge className={`rounded-md p-3 py-3.5`} variant={"outline"}>
        1 اختر التلاوة
      </Badge>
      <Separator orientation="horizontal" className={`max-w-4`} />
      <Badge className={`rounded-md p-3 py-3.5`} variant={"outline"}>
        1 اختر التلاوة
      </Badge>
    </header>
  )
}

export default HeaderSteps
