/* ModalView.tsx -------------------------------------------------------- */
import { useState, useId, useEffect } from "react";
import FilterView, { FilterItem } from "./FilterView";
import Button from "./ui/button/Button";
import MessageModule from "./MessageModule";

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
  userId : number;
  targetId : number;
  isShowRoom? : boolean
  onClickButton: (key: string, data?: FilterItem[]) => void;// 어떤 버튼이 눌렸는지 key 전달
}

/* ───────── ModalView ───────── */
export default function ModalView({
  title,
  content,
  content2,
  userId,
  targetId,
  bottomButton,
  isShowRoom = true,
  onClickButton,
}: Props) {

 return (
  <div className="fixed inset-0 z-[100000000] flex items-start justify-center overflow-auto bg-black/40 p-4 sm:items-center ">
    <div
      className={`
        flex flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900
        ${isShowRoom ? "w-full max-w-[95vw] h-[85vh]" : "w-[680px] h-[720px]"}  /* ↞ 핵심 */
      `}
      onClick={(e) => e.stopPropagation()}
    >
      {/* 헤더 */}
      <div className="rounded-t-2xl border-b border-gray-100 bg-gray-100 px-6 py-4 dark:border-white/10">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h2>
      </div>

     
      <MessageModule
          _userId={userId}
          _targetId={targetId}
          isShowRoom={isShowRoom}   /* ← true: 사이드바 포함, false: 채팅만 */
        />
      

      {/* 하단 버튼 */}
      <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4 dark:border-white/10">
        {bottomButton.map((btn) => (
          <Button
            key={btn.key}
            variant={btn.isActive ? "primary" : "ghost"}
            className={btn.isActive ? "" : "border border-gray-300"}
            onClick={() => onClickButton(btn.key)}
          >
            {btn.title}
          </Button>
        ))}
      </div>
    </div>
  </div>
);
}