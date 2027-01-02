"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/catalog";
import { track } from "@/lib/track";

/** Glass buy bar on phones. It steps aside while the payment form is on screen. */
export default function StickyBuy({ title, finalPrice, ethiopic }: { title: string; finalPrice: number; ethiopic: boolean }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const target = document.getElementById("buy");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { rootMargin: "0px 0px -120px 0px" });
    io.observe(target);
    return () => io.disconnect();
  }, []);
  return (
    <div inert={hidden} className={`fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition duration-300 lg:hidden ${hidden ? "translate-y-full opacity-0" : ""}`}>
      <div className="glass mx-auto flex max-w-md items-center gap-3 rounded-full py-2 pr-2 pl-5">
        <div className="min-w-0 flex-1 leading-tight">
          <p className={`truncate text-sm font-medium ${ethiopic ? "ethiopic" : ""}`}>{title}</p>
          <p className="font-bold">{formatPrice(finalPrice)}</p>
        </div>
        <a href="#buy" onClick={() => track("checkout", "Tapped Buy")} className="btn-primary shrink-0 px-7">Buy</a>
      </div>
    </div>
  );
}
