/* FilterView.tsx -------------------------------------------------------- */
import { useState, useId, useEffect } from "react";
import dayjs from "dayjs";
import Checkbox from "./form/input/Checkbox";
import Radio from "./form/input/Radio";
import Dropdown from "./Dropdown";
import DatePicker from "./DatePicker";
import ThumbnailManager from "../utils/ThumbnailManager"

/* -----------------------------------------------------------------------
 * 샘플 모델 (테스트용) --------------------------------------------------- */
export const sample = [
  { title: "국가", type: "radio", key: "countryId", option: [{ title: "전체", value: -1 }], selectedIndex: [0] },
  { title: "프로필 유형", type: "checkbox", key: "type", option: [{ title: "모델", value: "model" }], selectedIndex: [] },
  { title: "성별", type: "radio", key: "sex", option: [{ title: "전체", value: "all" }], selectedIndex: [0] },
  { title: "계정 상태", type: "checkbox", key: "accountState", option: [{ title: "활동 중", value: "normal" }], selectedIndex: [] },
  { title: "OS 타입", type: "dropdown", key: "osType", option: [{ title: "전체", value: "all" }], selectedIndex: [0] },
  { title: "고급 검색", type: "search", key: "searchType", value: "searchWord", option: [{ title: "유저아이디", value: "userId" }], selectedIndex: [0], default: [""] },
  { title: "날짜", type: "date", option: [{ key: "startDate", title: "시작시간" }, { key: "endDate", title: "종료시간" }], default: ["", ""] },
  { title: '신고 내용', type: "text", key: 'title', value: '신고내용', onClick: true },
  { title: '메모', type: 'textarea', key: 'memo', value: '', placeHolder: '테스트', lines: 4 },
  { title: '첨부파일', type: 'upload', key: 'file', option: [{ 'title': 'abc', 'value': 'url or 업로드전 파일' }] },
  { title: "이미지", type: "image", key: 'feed', option: [{ value: '', isDownload: true, isDelete: false, name: '' }] },
] as const;

/* -----------------------------------------------------------------------
 * 타입 선언
 * --------------------------------------------------------------------- */
export type Option =
  | { title: string; value: string | number; key?: string }           // 기존용
  | { value: string; isDownload?: boolean; isDelete?: boolean; name: string };      // 🔥 image용

type Base = { title: string; key: string; option: Option[] };

export type FilterItem =
  | (Base & { type: "radio" | "checkbox" | "dropdown"; selectedIndex: number[] })
  | (Base & { type: "search"; value: string; selectedIndex: number[]; default: [string] })
  | { title: string; type: "date" | "dateTime"; option: Option[]; default: [string, string] }
  | { title: string; type: "text"; value: string; onClick?: boolean }
  | { title: string; type: "textarea"; key: string; value: string; placeHolder: string; lines: number }
  | (Base & { type: "upload" })
  | (Base & { type: "image"; rows?: number }
    | { title: string; type: "youtube"; key: string; value: string }

  );

/* -----------------------------------------------------------------------
 * 컴포넌트 Props
 * --------------------------------------------------------------------- */
interface Props {
  data: FilterItem[];
  onChange?: (p: Record<string, any>) => void;
  onApply?: (p: Record<string, any>) => void;
  onTextClick?: (key: string, value: string) => void;
  isShowApplyButton?: boolean;
}

/* -----------------------------------------------------------------------
 * payload 생성 util
 * --------------------------------------------------------------------- */
const build = (state: FilterItem[]) => {
  const out: Record<string, any> = {};
  const checkboxKeys = new Set<string>();
  const uploadKeys = new Set<string>();

  // 1차 초기화
  state.forEach((it) => {
    if (it.type === "checkbox") {
      out[it.key] = [];
      checkboxKeys.add(it.key);
    } else if (it.type === "upload") {
      out[it.key] = [];
      uploadKeys.add(it.key);
    } else if (it.type !== "date" && it.type !== "dateTime" && it.type !== "image") {
      out[it.key] = "";
    }
  });

  // 2차 값 채우기
  state.forEach((it) => {
    switch (it.type) {
      case "search":
        out[it.key] = it.option[it.selectedIndex[0] ?? 0].value;
        out[it.value] = it.default[0] ?? "";
        break;

      case "text":
      case "textarea":
        out[it.key] = it.value;
        break;

      case "date":
      case "dateTime":
        it.option.forEach((o, idx) => {
          out[o.key!] = (it as any).default[idx] ?? "";
        });
        break;

      case "checkbox":
        it.selectedIndex.forEach((idx) => {
          out[it.key].push(it.option[idx].value);
        });
        break;

      case "radio":
      case "dropdown":
        out[it.key] = it.option[it.selectedIndex[0] ?? 0].value;
        break;

      case "upload":
        out[it.key] = it.option.map((f) => ({ title: (f as any).title, value: (f as any).value }));
        break;

      case "image":
        out[it.key] = it.option;                 // 🔥 key: option 전체
        break;

      case "youtube":
        out[it.key] = it.value;
        break;
    }
  });

  // 3차: 빈 배열 → ""
  Object.keys(out).forEach((k) => {
    if (
      Array.isArray(out[k]) &&
      out[k].length === 0 &&
      !checkboxKeys.has(k) &&
      !uploadKeys.has(k)
    ) {
      out[k] = "";
    }
  });

  return out;
};


/* -----------------------------------------------------------------------
 * FilterView
 * --------------------------------------------------------------------- */
export default function FilterView({
  data,
  onChange,
  onApply,
  onTextClick,
  isShowApplyButton = true,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const [form, setForm] = useState<FilterItem[]>(JSON.parse(JSON.stringify(data)));

  /* 최초 렌더 / 외부 data 변경 */
  useEffect(() => {
    onChange?.(build(form));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const next = JSON.parse(JSON.stringify(data));
    setForm(next);
    onChange?.(build(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  /* ---------------- helper ---------------- */
  const push = (next: FilterItem[]) => {
    setForm(next);
    onChange?.(build(next));
  };

  const toggle = (row: number, idx: number, multi = false) => {
    const copy = [...form] as any;
    const cur: number[] = copy[row].selectedIndex;
    copy[row].selectedIndex = multi
      ? cur.includes(idx) ? cur.filter((v: number) => v !== idx) : [...cur, idx]
      : [idx];
    push(copy);
  };

  const selDrop = (row: number, idx: number) => {
    const copy = [...form] as any;
    copy[row].selectedIndex = [idx];
    push(copy);
  };

  const setWord = (row: number, w: string) => {
    const copy = [...form] as any;
    copy[row].default[0] = w;
    push(copy);
  };

  const setDate = (row: number, idx: number, val: string) => {
    const copy = [...form] as any;
    copy[row].default[idx] = val;
    push(copy);
  };

  /* upload 핸들러 */
  const addUpload = (row: number, file: File) => {
    const copy = [...form] as any;
    copy[row].option = [...copy[row].option, { title: file.name, value: file }];
    push(copy);
  };

  const removeUpload = (row: number, index: number) => {
    const copy = [...form] as any;
    copy[row].option.splice(index, 1);
    push(copy);
  };

  const handleDownload = (file: { title: string; value: any }) => {
    const isFile = file.value instanceof File;
    const download = (blob: Blob | string, name: string) => {
      const url = typeof blob === "string" ? blob : URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      if (typeof blob !== "string") URL.revokeObjectURL(url);
    };

    if (isFile) download(file.value, file.title);
    else fetch(file.value).then((res) => res.blob()).then((b) => download(b, file.title))
      .catch(() => alert("파일 다운로드에 실패했습니다."));
  };



  async function onClickImageDownload(name, image) {
    try {

      var originUrl = ThumbnailManager.getOriginImage(image);

      const filename = name;

      try {
        // 2) blob 다운로드 (CORS GET 허용 필요)
        const res = await fetch(originUrl, { mode: "cors" });
        if (!res.ok) throw new Error("network");
        const blob = await res.blob();

        // 3) objectURL → <a download> 트리거
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = decodeURIComponent(filename);
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(blobUrl);
      } catch (err) {
        console.error(err);
        alert("이미지를 다운로드할 수 없습니다.");
      }
    } catch (e) {
      console.log(e);
      alert("이미지를 다운로드할 수 없습니다.");
    }
  }

  function previewImage(url: string) {
    var originUrl = ThumbnailManager.getOriginImage(url);
    window.open(originUrl, "_blank", "noopener,noreferrer");
  }

  /* ---------------- render ---------------- */
  return (
    <div className="w-full">
      <div className="rounded-2xl border border-gray-200 bg-white text-sm dark:border-gray-800 dark:bg-white/5">
        {form.map((item, i) => (
          <div
            key={`${uid}-${i}`}
            className={`grid grid-cols-[130px_1fr] items-center gap-4 border-b border-gray-200 dark:border-gray-700 ${i === form.length - 1 ? "border-b-0" : ""
              }`}
          >
            {/* 제목 */}
            <span
              className={`flex h-full items-center bg-gray-50 px-4 py-3 font-medium dark:bg-white/10 ${i === 0 ? "rounded-tl-2xl" : ""
                } ${i === form.length - 1 ? "rounded-bl-2xl" : ""}`}
            >
              {item.title}
            </span>

            {/* 값 영역 */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-3 pr-4">
              {/* textarea */}
              {item.type === "textarea" ? (
                <textarea
                  rows={item.lines}
                  value={item.value}
                  onChange={(e) => {
                    const next = [...form] as any;
                    next[i].value = e.target.value;
                    push(next);
                  }}
                  placeholder={item.placeHolder}
                  className="w-full resize-none rounded-md border border-gray-300 px-3 py-2
                             focus:border-brand-500 focus:ring-brand-500 dark:border-gray-600
                             dark:bg-white/10 dark:text-white/90"
                />

                /* radio / checkbox */
              ) : item.type === "radio" || item.type === "checkbox" ? (
                item.option.map((o, idx) =>
                  item.type === "radio" ? (
                    <Radio
                      key={(o as any).title}
                      name={`${uid}-radio-${i}`}
                      value={String(idx)}
                      checked={item.selectedIndex.includes(idx)}
                      onChange={() => toggle(i, idx)}
                      label={(o as any).title}
                    />
                  ) : (
                    <Checkbox
                      key={(o as any).title}
                      id={`${uid}-check-${i}-${idx}`}
                      checked={item.selectedIndex.includes(idx)}
                      onChange={() => toggle(i, idx, true)}
                      label={(o as any).title}
                    />
                  )
                )

                /* dropdown */
              ) : item.type === "dropdown" ? (
                <Dropdown
                  options={item.option}
                  selectedIdx={item.selectedIndex[0]}
                  onSelect={(idx) => selDrop(i, idx)}
                />

                /* text */
              ) : item.type === "text" ? (
                item.onClick ? (
                  <button
                    type="button"
                    onClick={() => onTextClick?.(item.key, item.value)}
                    className="max-w-full cursor-pointer text-brand-500 hover:underline"
                  >
                    {item.value}
                  </button>
                ) : (
                  <span className="whitespace-pre-line break-words">{item.value}</span>
                )


              )
                /* youtube 🔥 */
                : item.type === "youtube" ? (
                  <div className="basis-full w-full flex justify-center">
                    <div className="aspect-video w-full max-w-3xl overflow-hidden rounded-lg"> {/* 16:9 */}
                      <iframe
                        src={item.value.replace("watch?v=", "embed/")}
                        title="YouTube video"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full"
                      />
                    </div>
                  </div>
                )
                  /* image 🔥 */
                  : item.type === "image" ? (
                    <div className="basis-full w-full">
                      {/* rows 값 → 컬럼 수 */}
                      <div
                        className="grid gap-3"
                        style={{ gridTemplateColumns: `repeat(${item.rows ?? 5}, minmax(0, 1fr))` }}
                      >
                        {item.option.map((o, idx) => {
                          const img = o as { name: string, value: string; isDownload?: boolean; isDelete?: boolean };

                          return (
                            <div key={idx} className="relative aspect-square w-full overflow-hidden rounded-lg">
                              {/* 오버레이 */}
                              {(img.isDownload || img.isDelete) && (
                                <div className="absolute right-2 top-2 z-10 flex items-center gap-2">
                                  {img.isDelete + "" == "true" && (
                                    <span className="rounded-md bg-gray-700/70 px-1.5 py-0.5
                                   text-[11px] text-white">삭제됨</span>
                                  )}
                                  {img.isDownload && (
                                    <img
                                      src="/images/ic_download.png"
                                      className="cursor-pointer"
                                      onClick={() =>
                                        onClickImageDownload(img.name, img.value)
                                      }
                                    />
                                  )}
                                </div>
                              )}

                              {/* 썸네일 */}
                              <img
                                src={img.value}
                                alt=""
                                loading="lazy"
                                className="absolute inset-0 h-full w-full cursor-pointer object-cover"
                                onClick={() => previewImage(img.value)}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    /* upload */
                  ) :

                    item.type === "upload" ? (
                      <div className="flex flex-col space-y-2">
                        {item.option.length > 0 && (
                          <div className="flex flex-col space-y-1">
                            {item.option.map((file, idx) => {
                              return (
                                <div
                                  key={idx}
                                  className="grid grid-cols-[1fr_auto] gap-2 w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 dark:bg-white/10 dark:text-white/90"
                                >
                                  {/* 텍스트 영역 */}
                                  <div className="flex items-center w-full min-w-0">
                                    <span
                                      className="block w-full truncate text-sm text-gray-800 whitespace-nowrap overflow-hidden"
                                      title={file.title}
                                    >
                                      {file.title}
                                    </span>
                                  </div>

                                  {/* 버튼 영역 */}
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button type="button" onClick={() => handleDownload(file)}>
                                      <img src="/images/ic_download2.png" alt="다운로드" className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => removeUpload(i, idx)}>
                                      <img src="/images/ic_trash.png" alt="삭제" className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <label className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-2 focus:border-brand-500 focus:ring-brand-500 dark:border-gray-600 dark:bg-white/10 dark:text-white/90 w-fit">
                          <img src="/images/ic_link.png" alt="추가" className="w-4 h-4" />
                          <span>추가하기</span>
                          <input
                            type="file"
                            accept="*/*"
                            multiple
                            hidden
                            onChange={(e) => {
                              const files = e.target.files;
                              if (files) {
                                Array.from(files).forEach(file => addUpload(i, file));
                              }
                            }}
                          />
                        </label>
                      </div>
                    ) : item.type === "date" || item.type === "dateTime" ? (
                      <div className="flex items-center gap-4">
                        {item.option.map((o, idx) => (
                          <DatePicker
                            key={`${uid}-${(o as any).key}-${idx}`}
                            id={`${uid}-${(o as any).key}-${idx}`}
                            defaultDate={item.default[idx]}
                            format={item.type === "dateTime" ? "Y-m-d H:i" : "Y-m-d"}
                            showTime={item.type === "dateTime"}
                            placeholder={(o as any).title}
                            allowClear
                            onChange={(_, dateString) => setDate(i, idx, dateString)}
                            className="h-9 w-44 rounded-md border border-gray-300 px-2 text-sm
                                 focus:border-brand-500 focus:ring-brand-500 dark:border-gray-600
                                 dark:bg-white/10 dark:text-white/90"
                          />
                        ))}
                      </div>

                      /* search */
                    ) : item.type === "search" ? (
                      <>
                        <Dropdown
                          options={item.option}
                          selectedIdx={item.selectedIndex[0]}
                          onSelect={(idx) => selDrop(i, idx)}
                          width="w-40"
                        />
                        <input
                          value={item.default[0]}
                          onChange={(e) => setWord(i, e.target.value)}
                          placeholder="검색어를 입력하세요"
                          className="h-9 w-72 rounded-md border border-gray-300 px-3
                               focus:border-brand-500 focus:ring-brand-500 dark:border-gray-600
                               dark:bg-white/10 placeholder:text-gray-400"
                        />
                      </>
                    ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* 적용 버튼 */}
      {isShowApplyButton && (
        <div className="mt-4 flex justify-start">
          <button
            onClick={() => onApply?.(build(form))}
            className="h-9 rounded-md bg-brand-500 px-6 text-sm text-white shadow-sm"
          >
            필터 적용
          </button>
        </div>
      )}
    </div>
  );
}