const PATHS = {
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4-4",
  home: "M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5Z",
  book: "M12 6.5C10.2 5.2 7.6 4.5 4 4.5v13c3.6 0 6.2.7 8 2 1.8-1.3 4.4-2 8-2v-13c-3.6 0-6.2.7-8 2Zm0 0v13",
  tag: "M4 5v6.6a2 2 0 0 0 .6 1.4l6.4 6.4a2 2 0 0 0 2.8 0l5.6-5.6a2 2 0 0 0 0-2.8L13 4.6a2 2 0 0 0-1.4-.6H5a1 1 0 0 0-1 1Zm4.5 3.5h.01",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2.5-11.2a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.7m0 2.8h.01",
  phone: "M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 15h2",
  download: "M12 4v11m0 0 4-4m-4 4-4-4M5 20h14",
  check: "m5 12.5 4.5 4.5L19 7.5",
  close: "M7 7l10 10M17 7 7 17",
  left: "m14.5 6-6 6 6 6",
  right: "m9.5 6 6 6-6 6",
  share: "M12 15V4m0 0L8.5 7.5M12 4l3.5 3.5M7 11H6a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1",
  shield: "M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4Zm-3 9 2 2 4-4",
  plus: "M12 5v14M5 12h14",
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}
