import { useEffect, useState, useMemo } from "react";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";
import Label from "./form/Label";
import { CalenderIcon } from "../icons";
import Hook = flatpickr.Options.Hook;
import Button from "./ui/button/Button";
import DateOption = flatpickr.Options.DateOption;

type PropsType = {
    page: number;
    totalCount: number;
    pageSize: number;
    onClickPage: (page: number) => void;
};

export default function PagerView({
    page,
    totalCount,
    pageSize = 20,
    onClickPage
}: PropsType) {

    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(totalCount / pageSize)),
        [totalCount, pageSize],
    );

    /* 페이지 리스트 생성 (0-based) */
    const makePageList = (cur: number, total: number, radius = 2) => {
        if (total <= 7) return Array.from({ length: total }, (_, i) => i);

        const out: (number | "prev" | "next")[] = [];
        const push = (v: any) => {
            if (!out.includes(v)) out.push(v);
        };

        push(0); // 첫 페이지
        if (cur - radius > 1) push("prev");

        for (let p = cur - radius; p <= cur + radius; p++) {
            if (p > 0 && p < total - 1) push(p);
        }

        if (cur + radius < total - 2) push("next");
        push(total - 1); // 마지막 페이지

        return out;
    };

    const pages = makePageList(page, totalPages, 2);


    /* 페이지 이동 */
    const updatePage = (p: number) => {
        if (p < 0 || p >= totalPages) return;
        onClickPage(p);
    };

    return (
        <div className="flex items-center justify-between px-5 py-4 dark:border-white/10">
            <Button
                size="sm"
                variant="outline"
                onClick={() => updatePage(page - 1)}
                disabled={page === 0}
            >
                Prev
            </Button>

            <ul className="flex gap-1">
                {pages.map((p, idx) =>
                    p === "prev" || p === "next" ? (
                        <li key={`ellipsis-${idx}`}>
                            <span className="inline-block h-8 w-8 select-none text-center text-gray-400">
                                …
                            </span>
                        </li>
                    ) : (
                        <li key={`page-${p}`}>
                            <button
                                onClick={() => updatePage(p)}
                                className={`h-8 w-8 rounded-lg text-sm ${page === p
                                    ? "bg-brand-500 text-white"
                                    : "text-gray-700 hover:bg-brand-500/10 dark:text-gray-400 dark:hover:text-white"
                                    }`}
                            >
                                {p + 1}
                            </button>
                        </li>
                    ),
                )}
            </ul>

            <Button
                size="sm"
                variant="outline"
                onClick={() => updatePage(page + 1)}
                disabled={page + 1 >= totalPages}
            >
                Next
            </Button>
        </div>

    );
}
