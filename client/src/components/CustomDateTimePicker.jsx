import React, { useMemo, useState } from "react";

const WEEKDAYS_FA = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

const pad = (n) => String(n).padStart(2, "0");

const formatFaDateTime = (isoString) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return d.toLocaleString("fa-IR");
  }
};

const formatFaMonthYear = (year, month) => {
  const d = new Date(year, month, 1);
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
    }).format(d);
  } catch {
    return `${year}/${month + 1}`;
  }
};

const CustomDateTimePicker = ({
  value = "",
  onChange,
  label = "انتخاب تاریخ و ساعت",
  placeholder = "تاریخ و ساعت را انتخاب کنید...",
}) => {
  const initialDate = value ? new Date(value) : new Date(Date.now() + 60 * 60 * 1000);
  const safeInitial = Number.isNaN(initialDate.getTime()) ? new Date() : initialDate;

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(safeInitial.getFullYear());
  const [viewMonth, setViewMonth] = useState(safeInitial.getMonth());
  const [draftDate, setDraftDate] = useState(safeInitial);

  const openPicker = () => {
    const base = value ? new Date(value) : new Date(Date.now() + 60 * 60 * 1000);
    const valid = Number.isNaN(base.getTime()) ? new Date() : base;
    setDraftDate(valid);
    setViewYear(valid.getFullYear());
    setViewMonth(valid.getMonth());
    setOpen(true);
  };

  const daysGrid = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Map JS getDay() (0=Sun..6=Sat) to Saturday-start (0=Sat..6=Fri)
    const startOffset = (firstDay.getDay() + 1) % 7;
    const cells = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(viewYear, viewMonth, d));
    }
    return cells;
  }, [viewYear, viewMonth]);

  const changeMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectDay = (dayDate) => {
    const updated = new Date(draftDate);
    updated.setFullYear(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate());
    setDraftDate(updated);
  };

  const adjustTime = (unit, delta) => {
    const updated = new Date(draftDate);
    if (unit === "hour") {
      updated.setHours((updated.getHours() + delta + 24) % 24);
    } else {
      updated.setMinutes((updated.getMinutes() + delta + 60) % 60);
    }
    setDraftDate(updated);
  };

  const applyPreset = (hoursFromNow) => {
    const preset = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
    preset.setSeconds(0, 0);
    setDraftDate(preset);
    setViewYear(preset.getFullYear());
    setViewMonth(preset.getMonth());
  };

  const handleConfirm = () => {
    const finalDate = new Date(draftDate);
    finalDate.setSeconds(0, 0);
    onChange(finalDate.toISOString());
    setOpen(false);
  };

  const isSameDay = (a, b) =>
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={openPicker}
        className="w-full h-11 px-3 bg-white border border-black/50 rounded-2xl text-xs flex items-center justify-between gap-2 text-right outline-none active:scale-[0.99]"
      >
        <span className={`truncate ${value ? "text-black/80 font-medium" : "text-black/45"}`}>
          {value ? formatFaDateTime(value) : placeholder}
        </span>
        <span className="text-[11px] px-2 py-0.5 bg-yellow-300 border border-black/40 rounded-lg shrink-0 font-bold">
          تقویم
        </span>
      </button>

      {open && (
        <section
          className="bg-black/25 fixed top-0 left-0 w-screen h-[100dvh] z-[1180] backdrop-blur-sm flex items-end justify-center"
          onClick={() => setOpen(false)}
        >
          <section
            onClick={(e) => e.stopPropagation()}
            className="w-screen max-h-[88dvh] overflow-y-auto no-scrollbar ring ring-black/50 rounded-t-4xl bg-white p-5 pb-7 flex flex-col gap-3 animate-[firstload_180ms_ease]"
          >
            <section className="w-15 h-1 rounded-full bg-gray-500 mx-auto"></section>
            <h3 className="text-sm font-bold text-center text-black/80">{label}</h3>

            {/* Preset quick buttons */}
            <section className="grid grid-cols-3 gap-1.5">
              {[
                { label: "۱ ساعت دیگر", hours: 1 },
                { label: "فردا", hours: 24 },
                { label: "هفته بعد", hours: 168 },
              ].map((p) => (
                <button
                  type="button"
                  key={p.label}
                  onClick={() => applyPreset(p.hours)}
                  className="h-9 bg-blue-100 border border-black/40 rounded-xl text-[11px] font-bold text-black/80 active:scale-[0.98]"
                >
                  {p.label}
                </button>
              ))}
            </section>

            {/* Month Header */}
            <section className="flex items-center justify-between bg-gray-100 border border-black/40 rounded-2xl p-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="w-9 h-9 bg-white border border-black/40 rounded-xl grid place-items-center"
              >
                <img loading="lazy" decoding="async" src="/next.svg" alt="prev" className="size-4 rotate-180" />
              </button>
              <span className="text-xs font-bold text-black/80">
                {formatFaMonthYear(viewYear, viewMonth)}
              </span>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="w-9 h-9 bg-white border border-black/40 rounded-xl grid place-items-center"
              >
                <img loading="lazy" decoding="async" src="/next.svg" alt="next" className="size-4" />
              </button>
            </section>

            {/* Weekday labels */}
            <section className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-black/50">
              {WEEKDAYS_FA.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </section>

            {/* Days grid */}
            <section className="grid grid-cols-7 gap-1">
              {daysGrid.map((cell, idx) => {
                if (!cell) return <span key={`empty-${idx}`} />;
                const selected = isSameDay(cell, draftDate);
                const isToday = isSameDay(cell, new Date());
                return (
                  <button
                    type="button"
                    key={cell.toISOString()}
                    onClick={() => selectDay(cell)}
                    className={`h-9 rounded-xl border text-xs flex items-center justify-center transition-all ${
                      selected
                        ? "bg-lime-300 border-black/60 font-bold text-black"
                        : isToday
                        ? "bg-yellow-100 border-black/40 text-black/80 font-bold"
                        : "bg-gray-100 border-black/20 text-black/75"
                    }`}
                  >
                    {Number(cell.getDate()).toLocaleString("fa-IR")}
                  </button>
                );
              })}
            </section>

            {/* Time steppers */}
            <section className="grid grid-cols-2 gap-2 bg-gray-100 border border-dashed border-black/40 rounded-2xl p-2.5">
              <section className="flex flex-col items-center gap-1">
                <span className="text-[11px] text-black/60 font-bold">دقیقه</span>
                <section className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustTime("minute", -5)}
                    className="w-9 h-9 bg-red-200 border border-black/40 rounded-xl font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-sm" dir="ltr">
                    {pad(draftDate.getMinutes())}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustTime("minute", 5)}
                    className="w-9 h-9 bg-green-200 border border-black/40 rounded-xl font-bold text-sm"
                  >
                    +
                  </button>
                </section>
              </section>
              <section className="flex flex-col items-center gap-1">
                <span className="text-[11px] text-black/60 font-bold">ساعت</span>
                <section className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustTime("hour", -1)}
                    className="w-9 h-9 bg-red-200 border border-black/40 rounded-xl font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-sm" dir="ltr">
                    {pad(draftDate.getHours())}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustTime("hour", 1)}
                    className="w-9 h-9 bg-green-200 border border-black/40 rounded-xl font-bold text-sm"
                  >
                    +
                  </button>
                </section>
              </section>
            </section>

            {/* Preview & actions */}
            <p className="text-xs text-center text-black/70 bg-blue-50 border border-black/25 rounded-xl py-2 px-3">
              زمان انتخابی: <span className="font-bold">{formatFaDateTime(draftDate.toISOString())}</span>
            </p>
            <section className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-11 bg-red-400 border border-black/50 rounded-2xl text-sm font-bold"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="h-11 bg-lime-400 border border-black/50 rounded-2xl text-sm font-bold"
              >
                تایید زمان
              </button>
            </section>
          </section>
        </section>
      )}
    </div>
  );
};

export default CustomDateTimePicker;
