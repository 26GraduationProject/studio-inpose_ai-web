/* FilterView.tsx -------------------------------------------------------- */
import dayjs from "dayjs";



export const sample = [
  [{ title: "유형", value : '팬' },{ title: "계정 생성일", value : '2025-07-15 15:00:00' },{ title: "osType", value : 'iOS' },{ title: "광고성 정보 수신", value : '동의' }],
  [{ title: "생년월일", value : '1993-07-28' },{ title: "최근 접속일", value : '2025-07-16 18:00:00' },{ title: "계정 상태", value : '활동중' }, {title : '광고성 정보 수신 동의일자', value : '2025-07-15 15:00:00'}],
]

//  <Box1
//           title = {'기본정보'}
//           data = {sample}
//           buttons={[{key : 'button1',title:'버튼',image:'/images/ko.png'}]}
//           onClickButton={(b)=>console.log("button",b)}
//           >
//         </Box1>


/* ───────── 타입 ───────── */
export type DataItem  = { title: string; value: string };
export type ButtonCfg = { key: string; title: string; image?: string };

interface Props {
  title: string;
  data: DataItem[][];
  icon?: string;                       // ⭐️ string(경로·URL) 로 변경
  buttons?: ButtonCfg[];
  onClickButton?: (key: string) => void;
}

export default function Box1({
  title,
  data,
  icon,
  buttons = [],
  onClickButton,
}: Props) {


  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6 bg-white dark:border-white/10 dark:bg-white/5">
      {/* ─── 타이틀 · 버튼 ─────────────────────────────────── */}
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* 타이틀 + 아이콘 */}
        <div className="flex items-center gap-2">
          {icon && (
            <img
              src={icon}
              alt=""
              className="w-[18px] h-[18px] object-contain text-gray-500 shrink-0"
            />
          )}
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {title}
          </h3>
        </div>

        {/* 버튼 그룹 */}
        {buttons.length > 0 && (
          <div className="flex items-center gap-3">
            {buttons.map((b) => (
              <button
                key={b.key}
                onClick={() => onClickButton?.(b.key)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3
                           text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800
                           dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
              >
                {b.image && <img src={b.image} alt="" width={20} height={20} />}
                {b.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="h-px w-full bg-gray-100 dark:bg-white/10 mb-5" />

      {/* ─── 줄(row) 단위 그리드 ───────────────────────────── */}
      <div className="space-y-6">
        {data.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="grid gap-x-5 gap-y-6"
            style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0,1fr))` }}
          >
            {row.map(({ title, value }, colIdx) => (
              <div key={colIdx} className="flex flex-col min-w-0">
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  {title}
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90 break-all">
                  {value}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}