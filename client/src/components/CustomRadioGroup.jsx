import React from "react";

const CustomRadioGroup = ({
  options = [],
  value,
  onChange,
  className = "",
  wrap = false,
}) => {
  return (
    <section
      role="radiogroup"
      className={`flex items-center gap-1.5 ${
        wrap ? "flex-wrap" : "overflow-x-scroll no-scrollbar"
      } ${className}`}
    >
      {options.map((opt) => {
        const active = String(value) === String(opt.value);
        return (
          <button
            type="button"
            role="radio"
            aria-checked={active}
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`text-xs px-3 h-9 border border-black/50 rounded-full text-nowrap flex items-center gap-1.5 transition-all active:scale-[0.98] ${
              active ? "bg-lime-300 font-bold text-black" : "bg-gray-200 text-black/70"
            }`}
          >
            <span
              className={`w-3 h-3 rounded-full border border-black/60 shrink-0 grid place-items-center ${
                active ? "bg-white" : "bg-transparent"
              }`}
            >
              {active && <span className="w-1.5 h-1.5 rounded-full bg-black"></span>}
            </span>
            <span>{opt.label}</span>
          </button>
        );
      })}
    </section>
  );
};

export default CustomRadioGroup;
