import React from "react";

interface BrandMarkProps {
  variant?: "dark" | "light";
  size?: number;
  showWordmark?: boolean;
}

export function BrandMark({
  variant = "light",
  size = 28,
  showWordmark = true,
}: BrandMarkProps) {
  const textColor = variant === "dark" ? "text-[#F8FAFC]" : "text-[#0F172A]";
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="10"
          fill="#22C55E"
        />
        <path
          d="M16 5.5L24.2 9.2V15.8C24.2 20.8 20.7 24.6 16 26.3C11.3 24.6 7.8 20.8 7.8 15.8V9.2L16 5.5Z"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          fill="rgba(255, 255, 255, 0.14)"
        />
        <path
          d="M17.1 10.1L12.6 16.4H16L14.8 21.7L19.4 15.4H16L17.1 10.1Z"
          fill="#FFFFFF"
        />
      </svg>
      {showWordmark && (
        <span className={`text-[15px] font-bold tracking-tight ${textColor}`}>
          VoltGuard
          <span className="ml-1 font-semibold text-[#16A34A]">× Battery Smart</span>
        </span>
      )}
    </span>
  );
}
