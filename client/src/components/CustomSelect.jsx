import React, { useState } from "react";

const CustomSelect = ({
  options = [],
  value,
  onChange,
  placeholder = "انتخاب کنید...",
  label = "",
  className = "",
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const selected = options.find((opt) => String(opt.value) === String(value));

  return (
    <div className={`relative w-full ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(true)}
        className={`w-full h-11 px-3 bg-white border border-black/50 rounded-2xl text-xs flex items-center justify-between gap-2 text-right outline-none transition-transform active:scale-[0.99] ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        <span className={`truncate ${selected ? "text-black/80 font-medium" : "text-black/45"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <img
          src="/next.svg"
          alt="open"
          className={`size-4 shrink-0 transition-transform duration-200 ${open ? "rotate-90" : "-rotate-90"}`}
        />
      </button>

      {open && (
        <section
          className="bg-black/20 fixed top-0 left-0 w-screen h-[100dvh] z-[1150] backdrop-blur-sm flex items-end justify-center"
          onClick={() => setOpen(false)}
        >
          <section
            onClick={(e) => e.stopPropagation()}
            className="w-screen h-max max-h-[70dvh] ring ring-black/50 rounded-t-4xl bg-white p-5 pb-7 flex flex-col gap-3 animate-[firstload_180ms_ease]"
          >
            <section className="w-15 h-1 rounded-full bg-gray-500 mx-auto"></section>
            {label && (
              <h3 className="text-sm font-bold text-center text-black/80">{label}</h3>
            )}
            <section className="flex flex-col gap-1.5 overflow-y-auto no-scrollbar">
              {options.length === 0 ? (
                <p className="text-xs text-black/50 text-center py-4">گزینه‌ای موجود نیست</p>
              ) : (
                options.map((opt) => {
                  const isSelected = String(opt.value) === String(value);
                  return (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`w-full min-h-12 px-3 py-2 rounded-xl border text-sm flex items-center justify-between gap-2 transition-colors ${
                        isSelected
                          ? "bg-lime-300 border-black/50 font-bold text-black"
                          : "bg-gray-100 border-black/25 text-black/80"
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected && (
                        <img loading="lazy" decoding="async" src="/check.svg" alt="selected" className="size-4 shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </section>
          </section>
        </section>
      )}
    </div>
  );
};

export default CustomSelect;
