import { useEffect } from "react";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";
import Label from "./form/Label";
import { CalenderIcon } from "../icons";
import Hook = flatpickr.Options.Hook;
import DateOption = flatpickr.Options.DateOption;
import utcPlugin from "flatpickr/dist/plugins/utc";   // ★

/* ─── 새 props ─── */
type Props = {
  id: string;
  mode?: "single" | "multiple" | "range" | "time";
  /* format: flatpickr dateFormat (Y-m-d, Y-m-d H:i:S 등) */
  format?: string;           // ← 추가
  showTime?: boolean;        // ← 추가: 시간 피커 표시 여부
  defaultDate?: flatpickr.Options.DateOption;
  onChange?: flatpickr.Options.Hook | flatpickr.Options.Hook[];
  label?: string;
  placeholder?: string;
};

export default function DatePicker({
  id,
  mode = "single",
  format = "Y-m-d",          // 기본 YYYY-MM-DD
  showTime = false,
  defaultDate,
  onChange,
  label,
  placeholder,
}: Props) {
  useEffect(() => {
    const fp = flatpickr(`#${id}`, {
      mode,
      static: true,
      monthSelectorType: "static",
      dateFormat: format,
      enableTime: showTime,
      time_24hr: showTime,
      defaultDate,
      onChange,
      
    });

    return () => {
      fp && !Array.isArray(fp) && fp.destroy();
    };
  }, []);

  return (
    <div>
      {label && <Label htmlFor={id}>{label}</Label>}

      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
          <CalenderIcon className="size-5" />
        </span>

        <input
          id={id}
          placeholder={placeholder}
          className="h-10 w-full rounded-lg border bg-transparent px-4 py-2.5 pl-12 text-sm text-gray-800 
                     placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden
                     focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900
                     dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
        />
      </div>
    </div>
  );
}