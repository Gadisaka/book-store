import { withBase } from "@/lib/config";

/** The picture has a white background, so it sits on a white chip. */
export default function TelebirrLogo({ className = "h-6" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={withBase("/telebirr.png")} alt="telebirr" width={320} height={179} className={`w-auto rounded-md bg-white px-1 ${className}`} />;
}
