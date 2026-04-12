/* ModalView.tsx -------------------------------------------------------- */
import { useState, useId, useEffect } from "react";
import FilterView, { FilterItem } from "./FilterView";
import Button from "./ui/button/Button";

{state.isShowReportDetailModal && <ModalView
          title={'신고 내용'}
          filterViewData={state.reportDetailModalData}
          bottomButton={[{ title: '취소', key: 'cancel', isActive: false }, { title: '저장하기', key: 'save', isActive: true }]}
          onClickButton={(key, data) => onClick.onClickReportDetailModelButton(key, data)}
          onClick={(key, value) => onClick.onClickReportDetail(key, value)}
        >
        </ModalView>}

const [reportDetailModalData, setReportDetailModalData] = useState([
    { title: "신고 ID", type: "text", key: 'reportId', value: "", onClick: false },
    { title: "신고 대상 닉네임", type: "text", key: 'targetNickname', value: "", onClick: true },
    { title: "신고 내용", type: "text", key: 'reason', value: "" },
    { title: "신고 일시", type: "text", key: 'createdAt', value: "" },
    { title: "신고자 닉네임", type: "text", key: 'nickname', value: "", onClick: true },
    { title: "컨텐츠 유형", type: "text", key: 'type', value: "" },
    { title: "원문 보러 가기", type: "text", key: 'targetId', value: "↗", onClick: true },
    { title: "처리 상태", type: "radio", key: 'state', selectedIndex: [0], option: [{ title: "미확인", value: "ready" }, { title: "조치함", value: "done" }, { title: "보류함", value: "hold" }, { title: "확인 중", value: "inProcess" }] },
    { title: "메모", type: "textarea", key: 'memo', value: "", lines: 5 },
    ]);
    

/* ───────── 버튼 메타 타입 ───────── */
export type ModalButtonMeta = {
  key: string;        // 클릭 시 식별용
  title: string;      // 표시될 텍스트
  isActive?: boolean; // true → 파란색(primary) / false → 흰색(ghost)
};

/* ───────── 컴포넌트 Props ───────── */
interface Props {
  title: string;                       // 모달 헤드라인
  filterViewData: FilterItem[];        // 표 데이터 (FilterView)
  bottomButton: ModalButtonMeta[];     // 하단 버튼 메타 정보
  onClick?: (key: string, value: string) => void;
  onClickButton: (key: string, data?: FilterItem[]) => void;// 어떤 버튼이 눌렸는지 key 전달
  onChange?: (data?: FilterItem[]) => void;// 어떤 버튼이 눌렸는지 key 전달
}

/* ───────── ModalView ───────── */
export default function ModalView({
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
            {'신고 내용'}
          </h2>
        </div>

        {/* 본문 */}
        <div className="space-y-4 px-6 py-6">
          {filterViewData.length != 0 && <FilterView data={filterViewData} isShowApplyButton={false} onChange={(p) => (handleFilterChange(p))} onTextClick={(key,value)=>onClick(key,value)} />}
        </div>

        {/* 하단 버튼 */}
        <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4 dark:border-white/10">
          <Button
              key={'cancel'}
              variant={"ghost"}
              className={"border border-gray-300"} // ghost+테두리
              onClick={() => onClickButton(btn.key, filterData)}
            >
              {btn.title}
            </Button>


            <Button
              key={'confirm'}
              variant={primary}
              className={btn.isActive ? "" : "border border-gray-300"} // ghost+테두리
              onClick={() => onClickButton(btn.key, filterData)}
            >
              {btn.title}
            </Button>
        </div>
      </div>
    </div>
  );
}