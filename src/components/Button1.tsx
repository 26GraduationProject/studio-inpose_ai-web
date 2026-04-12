import React from "react";

export default function Button1({
  icon,
  title,
  keyId,
  onClick,
}: {
  icon?: string;
  title: string;
  keyId: string;
  onClick?: (key: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(keyId)}
      className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-8 py-4 text-base font-semibold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 active:shadow-inner dark:border-gray-600 dark:bg-transparent dark:text-gray-200 dark:hover:bg-white/5"
    >
      {icon && (
        <img
          src={icon}
          alt=""
          className="h-5 w-5 object-contain text-inherit"
        />
      )}
      <span>{title}</span>
    </button>
  );
}
