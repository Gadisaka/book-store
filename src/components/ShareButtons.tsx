"use client";

import { useEffect, useState } from "react";

export default function ShareButtons({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(window.location.href.split("#")[0]), []);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    ["Telegram", `https://t.me/share/url?url=${u}&text=${t}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`],
    ["X", `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-medium text-ink-soft">Share</span>
      {links.map(([name, href]) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="chip py-1 text-xs">{name}</a>
      ))}
      <button
        onClick={async () => {
          try {
            if (navigator.share) await navigator.share({ title, url });
            else {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }
          } catch {}
        }}
        className="chip py-1 text-xs"
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}
