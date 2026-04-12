import React from "react";
import Badge from "./ui/badge/Badge";

type BadgeOpt = {
  title: string | number;                          // 뱃지 텍스트
  color:
    | "primary" | "success" | "error"
    | "warning" | "info"    | "light" | "dark";
};

type Item = {
  title: string;
  value: string | number;
  badge?: BadgeOpt;
};

interface Props {
  data: Item[][];                                  // 이중 배열
}

export default function Box2({ data }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {data.map((row, rowIdx) => (
        /* 컬럼 수 = row.length */
        <div
          key={rowIdx}
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}
        >
          {row.map((item, colIdx) => (
            <div
              key={colIdx}
              className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
            >
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {item.title}
              </div>
              <div className="flex items-center gap-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                {item.value}

                {item.badge && (
                  <Badge color={item.badge.color}>{item.badge.title}</Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}