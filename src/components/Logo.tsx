import { SITE_NAME } from "@/lib/config";
import Icon from "./Icons";

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-ink text-white">
        <Icon name="book" className="h-[18px] w-[18px]" />
      </span>
      <span className="text-[17px] font-semibold tracking-tight whitespace-nowrap text-ink">{SITE_NAME}</span>
    </span>
  );
}
