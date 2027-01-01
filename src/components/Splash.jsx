import React from "react";

export function Splash({ onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex min-h-screen w-full flex-col items-center justify-center bg-[#FFFFE4] px-6 select-none ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <img
        src="/assets/brand/20261102_003529_0000.png"
        alt="Pans Mart"
        className="h-[260px] w-[260px] object-contain mix-blend-multiply"
      />
    </div>
  );
}

export default Splash;
