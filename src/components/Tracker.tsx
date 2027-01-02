"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/track";

/** Where this visit came from: an ad, another site, or nowhere known. */
function cameFrom() {
  const p = new URLSearchParams(location.search);
  if (p.get("fbclid")) return "Facebook";
  if (p.get("utm_source")) return p.get("utm_source")!;
  try {
    const host = new URL(document.referrer).hostname.replace(/^(www|m|l|lm)\./, "");
    if (host === location.hostname) return undefined;
    if (/facebook|fb\.com/.test(host)) return "Facebook";
    if (/instagram/.test(host)) return "Instagram";
    if (/t\.me|telegram/.test(host)) return "Telegram";
    if (/google\./.test(host)) return "Google";
    return host;
  } catch {
    return undefined;
  }
}

export default function Tracker() {
  const path = usePathname();
  useEffect(() => {
    track("view", undefined, cameFrom());
  }, [path]);
  return null;
}
