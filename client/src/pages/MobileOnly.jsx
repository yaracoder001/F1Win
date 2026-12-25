import React, { useEffect } from "react";

const MobileOnly = () => {
  useEffect(() => {
    document.title = "فرمول برنده";
  }, []);
  return (
    <div className="flex flex-col justify-center items-center gap-4 w-screen h-screen p-6 text-center">
      <img loading="lazy" decoding="async" src="/mob_only.png" className="w-40" alt="mobile only" />
      <h1 className="text-xl font-bold">کاربر فرمول برنده عزیز</h1>
      <p className="text-black/50 text-sm w-[90%] leading-6">
        این پلتفرم فقط برای دستگاه موبایلی ساخته شده و بجز آن قابل دسترس
        نمیباشد.
      </p>
    </div>
  );
};

export default MobileOnly;
