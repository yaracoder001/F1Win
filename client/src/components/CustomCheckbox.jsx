import React from "react";

const CustomCheckbox = ({
  checked = false,
  onChange,
  label = "",
  description = "",
  className = "",
  disabled = false,
}) => {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border text-right transition-all outline-none active:scale-[0.99] ${
        checked
          ? "bg-lime-200 border-black/50"
          : "bg-gray-100 border-black/25"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} ${className}`}
    >
      <span
        className={`w-5 h-5 rounded-md border border-black/50 shrink-0 grid place-items-center transition-colors ${
          checked ? "bg-lime-400" : "bg-white"
        }`}
      >
        {checked && <img loading="lazy" decoding="async" src="/check.svg" alt="checked" className="size-3.5" />}
      </span>
      <span className="flex flex-col min-w-0 flex-1">
        <span className="text-xs font-bold text-black/80 truncate">{label}</span>
        {description && (
          <span className="text-[11px] text-black/55 leading-4">{description}</span>
        )}
      </span>
    </button>
  );
};

export default CustomCheckbox;
