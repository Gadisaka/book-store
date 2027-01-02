const TOP_SELLERS = ["import", "export", "youtube", "manipulation", "online job"];

export function fakeSold(id: string, title: string): number {
  const low = title.toLowerCase();
  const isTop = TOP_SELLERS.some((k) => low.includes(k));

  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;

  if (isTop) return 750 + (h % 251);
  return 150 + (h % 351);
}
