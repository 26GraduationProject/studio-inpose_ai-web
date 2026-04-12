import { useState, useRef, useEffect } from "react";

export type Option = {
  /** date 전용(startDate·endDate)만 사용 - 그 외에는 undefined */
  key?:   string;
  title: string;
  value: string | number;
};

interface Props {
  options: Option[];
  selectedIdx: number;
  onSelect: (idx: number) => void;
  /** Tailwind 폭 클래스 (기본  w-32 = 128 px) */
  width?: string;
}

/* TailAdmin-style 드롭다운 */
export default function InlineDropdown({
  options,
  selectedIdx,
  onSelect,
  width = "w-32",
}: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  /* 바깥 클릭 & Esc */
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if ("key" in e && e.key === "Escape") return setOpen(false);
      if ("target" in e && boxRef.current && !boxRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={boxRef} className={`relative ${width}`}>
      {/* 토글 버튼 */}
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex h-9 w-full items-center rounded-md border border-gray-300
                   bg-white px-3 text-sm text-gray-700 
                   focus:border-brand-500 focus:ring-1 focus:ring-brand-500/40
                   dark:border-gray-600 dark:bg-white/10 dark:text-white/90"
      >
        {/* 왼쪽 화살표 */}
        <svg
          className={`mr-2 h-4 w-4 transform transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
        {options[selectedIdx]?.title ?? "선택"}
      </button>

      {/* 메뉴 */}
      {open && (
        <ul
          className="absolute z-[9999] mt-1 max-h-60 w-full overflow-auto rounded-lg border
                     border-gray-200 bg-white py-2 text-sm shadow-xl
                     dark:border-gray-700 dark:bg-gray-900"
        >
          {options.map((opt, idx) => (
            <li
              /* key: opt.key 있으면 사용, 없으면 opt.value-idx 조합 */
              key={`${opt.key ?? opt.value}-${idx}`}
              onClick={() => {
                onSelect(idx);
                setOpen(false);
              }}
              className={`cursor-pointer select-none px-4 py-[6px] ${
                idx === selectedIdx
                  ? "bg-brand-500 text-white dark:bg-brand-500"
                  : "text-gray-700 hover:bg-gray-100 dark:text-white/90 dark:hover:bg-white/5"
              }`}
            >
              {opt.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}