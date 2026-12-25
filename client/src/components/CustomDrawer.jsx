import React from "react";

const CustomDrawer = ({
  open,
  onClose,
  title = "",
  children,
  className = "",
  zIndex = "z-[1000]",
}) => {
  return (
    <section
      className={`bg-black/20 fixed top-0 left-0 w-screen h-[100dvh] ${zIndex} backdrop-blur-sm transition-opacity duration-200 ${
        open ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onClick={onClose}
    >
      <section
        onClick={(e) => e.stopPropagation()}
        className={`w-screen max-h-[88dvh] overflow-y-auto no-scrollbar ring ring-black/50 rounded-t-4xl bg-white fixed left-0 p-5 pb-7 flex flex-col gap-3 transition-all duration-300 ${
          open ? "opacity-100 bottom-0" : "opacity-0 -bottom-[100%]"
        } ${className}`}
      >
        <section className="w-15 h-1 rounded-full bg-gray-500 mx-auto shrink-0"></section>
        {title && (
          <h2 className="text-sm font-bold text-black/80 text-center shrink-0">
            {title}
          </h2>
        )}
        {children}
      </section>
    </section>
  );
};

export default CustomDrawer;
