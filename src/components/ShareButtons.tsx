"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icons";

const ITEM = "flex min-h-11 w-full items-center px-4 text-left text-[15px] font-medium text-ink transition hover:bg-black/5";

export default function ShareButtons({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setUrl(window.location.href.split("#")[0]), []);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    ["Telegram", `https://t.me/share/url?url=${u}&text=${t}`],
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["X", `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
  ];

  // Phones get their own share sheet; computers get the menu.
  async function share() {
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
      } catch {}
    } else setOpen((v) => !v);
  }

  return (
    <div ref={box} className="relative inline-block">
      <button onClick={share} aria-expanded={open} className="btn-secondary">
        <Icon name="share" className="h-[18px] w-[18px]" /> Share
      </button>
      {open && (
        <div className="glass absolute top-full left-0 z-30 mt-2 w-48 divide-y divide-black/5 overflow-hidden rounded-2xl bg-white/80">
          {links.map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className={ITEM}>{name}</a>
          ))}
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              } catch {}
            }}
            className={ITEM}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}
