import { useEffect, useState, useMemo } from "react";
import {
  Table, TableBody, TableCell, TableHeader, TableRow,
} from "./ui/table";
import Badge from "./ui/badge/Badge";
import Button from "./ui/button/Button";
import Checkbox from "./form/input/Checkbox";
import PagerView from "./PagerView";

/* ────────────── 타입 정의 ────────────── */
type TextOpt  = { value: string | number; title: string };
type BadgeOpt = {
  title : string;
  value : string | number;
  color :
    | "primary" | "success" | "error" | "warning"
    | "info"    | "light"   | "dark";
};

export type Col = {
  title  : string;
  key    : string;
  type   : "text" | "badge" | "image";
  onClick: boolean;
  isKey  : boolean;
  option?: (TextOpt | BadgeOpt)[];
};

export type ButtonCfg = { key: string; title: string; image?: string };

export interface SelectInfo {
  index: number[];
  id:    (string | number)[];
}

interface Props {
  /* 헤더 영역 */
  title: string;
  button: [ButtonCfg];
  isShowCheck: boolean;

  /* 테이블 */
  header: Col[];
  data: Record<string, any>[];
  dataKey: string;

  /* 페이지 */
  isShowPage : boolean;
  page: number;
  totalCount: number;
  pageSize: number;
  onClickPage: (page: number) => void;

  /* 선택 (옵션) */
  selected?: SelectInfo;
  onChangeSelected?: (next: SelectInfo) => void;

  /* 콜백 */
  onClickData: (columnKey: string,row: Record<string, any>) => void;
  onClickButton: (key: string) => void;           // ← key만 전달
}

/* ── TableView ───────────────────────────────────── */
export default function TableView({
  title, button, isShowCheck,
  header, data, dataKey,
  isShowPage = true,page, totalCount, pageSize, onClickPage,
  selected, onChangeSelected,
  onClickData, onClickButton,
}: Props) {
  /* 언컨트롤드용 내부 state */
  const [innerSel, setInnerSel] = useState<SelectInfo>({ index: [], id: [] });

  /* source-of-truth */
  const sel   = selected ?? innerSel;
  const setSel = onChangeSelected ?? setInnerSel;
  const curIdx = Array.isArray(sel.index) ? sel.index : [];

  /* idx[] → SelectInfo */
  const buildInfo = (idxArr: number[]): SelectInfo => ({
    index: idxArr,
    id:    idxArr.map(i => data[i][dataKey]),
  });

  /* 전체 선택 */
  const dataLen   = data.length;
  const selectAll = dataLen > 0 && curIdx.length === dataLen;

  const handleSelectAll = () => {
    const next = selectAll ? [] : data.map((_, i) => i);
    setSel(buildInfo(next));
  };

  const handleRowSelect = (idx: number) => {
    const next = curIdx.includes(idx)
      ? curIdx.filter(n => n !== idx)
      : [...curIdx, idx];
    setSel(buildInfo(next));
  };

  /* ─── 렌더 ─── */
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
      {/* 타이틀 & 툴바 */}
      <div className="mb-4 mt-4 flex flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</h3>

        <div className="flex items-center gap-3">
          {button.map(b => (
            <button
              key={b.key}
              onClick={() => onClickButton(b.key)}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
            >
              {b.image && <img src={b.image} width={20} height={20} />}
              {b.title}
            </button>
          ))}
        </div>
      </div>

      {/* ===== 표 ===== */}
      <div className="max-w-full overflow-x-auto">
        <Table>
          {/* 헤더 */}
          <TableHeader className="border-b border-t border-gray-100 dark:border-white/10">
            <TableRow className="bg-gray-50 dark:bg-gray-800">
              {header.map((h, i) => (
                <TableCell
                  key={h.key}
                  isHeader
                  className="whitespace-nowrap px-5 py-3 text-center text-sm font-medium text-gray-700 dark:text-gray-100"
                >
                  <div className="flex items-center gap-5">
                    {isShowCheck && i === 0 && (
                      <Checkbox checked={selectAll} onChange={handleSelectAll} />
                    )}
                    <span>{h.title}</span>
                  </div>
                </TableCell>
              ))}
            </TableRow>
          </TableHeader>

          {/* 바디 */}
          <TableBody className="divide-y divide-gray-100 dark:divide-white/10">
            {data.map((row, idxRow) => (
              <TableRow key={row[dataKey] ?? idxRow}>
                {header.map((col, colIdx) => {
                  let content: React.ReactNode = row[col.key];

                  /* 셀 내용 변환 */
                  if (col.type === "text") {
                    const f = (col.option as TextOpt[] | undefined)
                      ?.find(o => o.value === row[col.key]);
                    if (f) content = f.title;
                  } else if (col.type === "image") {
                    const img = (col.option as { value: any; image: string }[] | undefined)
                      ?.find(o => o.value === row[col.key])?.image;
                    if (img) content = (
                      <img src={img} alt="" className="h-6 w-6 rounded-full object-cover" />
                    );
                  } else if (col.type === "badge") {
                    const f = (col.option as BadgeOpt[] | undefined)
                      ?.find(o => o.value === row[col.key]);
                    if (f) content = (
                      <Badge color={f.color} variant="light" size="sm">
                        {f.title ?? f.value}
                      </Badge>
                    );
                  }

                  return (
                    <TableCell
                      key={col.key}
                      onClick={col.onClick ? () => onClickData(col.key,row) : undefined}
                      className="whitespace-nowrap px-5 py-4 text-center text-sm font-medium"
                    >
                      <div className="flex items-center gap-5">
                        {isShowCheck && colIdx === 0 && (
                          <Checkbox
                            checked={curIdx.includes(idxRow)}
                            onChange={() => handleRowSelect(idxRow)}
                          />
                        )}
                        {col.onClick ? (
                          <button
                            onClick={() => onClickData(col.key,row)}
                            className="cursor-pointer text-brand-500 hover:underline"
                          >
                            {content}
                          </button>
                        ) : (
                          <span className="text-gray-700 dark:text-gray-100">
                            {content}
                          </span>
                        )}
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 페이지네이션 */}
      {isShowPage &&<div className="border-t" />}
      
      {isShowPage && <PagerView
        page={page}
        pageSize={pageSize}
        totalCount={totalCount}
        onClickPage={onClickPage}
      />}
    </div>
  );
}