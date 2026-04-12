/* ModalView.tsx -------------------------------------------------------- */
import { useState, useId, useEffect } from "react";
import FilterView, { FilterItem } from "./FilterView";
import Button from "./ui/button/Button";

/* ───────── 버튼 메타 타입 ───────── */
export type ModalButtonMeta = {
  key: string;        // 클릭 시 식별용
  title: string;      // 표시될 텍스트
  isActive?: boolean; // true → 파란색(primary) / false → 흰색(ghost)
};

/* ───────── 컴포넌트 Props ───────── */
interface Props {
  title: string;                       // 모달 헤드라인
  content?: string;                    // 서브 텍스트 1
  content2?: string;                   // 서브 텍스트 2
  filterViewData: FilterItem[];        // 표 데이터 (FilterView)
  bottomButton: ModalButtonMeta[];     // 하단 버튼 메타 정보
  onClick?: (key: string, value: string) => void;
  onClickButton: (key: string, data?: FilterItem[]) => void;// 어떤 버튼이 눌렸는지 key 전달
  onChange?: (data?: FilterItem[]) => void;// 어떤 버튼이 눌렸는지 key 전달
}

/* ───────── ModalView ───────── */
export default function ModalView({
  title,
  content,
  content2,
  filterViewData,
  bottomButton,
  onClickButton,
  onChange,
  onClick
}: Props) {


  function handleFilterChange(data: FilterItem[]) {
    setFilterData(data);       // 1️⃣ 상태 저장
    onChange?.(data);          // 2️⃣ 상위로 이벤트 버블
  }

  const [filterData, setFilterData] = useState<FilterItem[]>()

  return (
    <div className="fixed inset-0 z-[100000000] flex items-start justify-center overflow-auto bg-black/40 p-4 sm:items-center">
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="rounded-t-2xl border-b border-gray-100 bg-gray-100 px-6 py-4 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {title}
          </h2>
        </div>

        {/* 본문 */}
        <div className="space-y-4 px-6 py-6">
          {content && (
            <p className="text-sm text-gray-700 dark:text-gray-300">{content}</p>
          )}
          {content2 && (
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {content2}
            </p>
          )}

          {filterViewData.length != 0 && <FilterView data={filterViewData} isShowApplyButton={false} onChange={(p) => (handleFilterChange(p))} onTextClick={(key,value)=>onClick(key,value)} />}
        </div>

        {/* 하단 버튼 */}
        <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4 dark:border-white/10">
          {bottomButton.map((btn) => (
            <Button
              key={btn.key}
              variant={btn.isActive ? "primary" : "ghost"}
              className={btn.isActive ? "" : "border border-gray-300"} // ghost+테두리
              onClick={() => onClickButton(btn.key, filterData)}
            >
              {btn.title}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}