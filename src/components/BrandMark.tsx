import React from "react";

interface BrandMarkProps {
  variant?: "dark" | "light";
  size?: number;
  showWordmark?: boolean;
}

/**
 * Official VoltGuard split-lightning "V" vector emblem on vivid electric green.
 */
export function VoltGuardLogoIcon({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="VoltGuard logo"
    >
      <rect width="100" height="100" rx="22" fill="#18F24B" />
      {/* Left solid V wing */}
      <path
        d="M 8 23 L 31 23 L 40 52 L 34 59 L 44 83 L 35 83 Z"
        fill="#050806"
      />
      {/* Right lightning-bolt V wing */}
      <path
        d="M 65 23 L 92 23 L 64 51 L 78 51 L 47 84 L 54 57 L 42 57 Z"
        fill="#050806"
      />
    </svg>
  );
}

export function BrandMark({
  variant = "light",
  size = 28,
  showWordmark = true,
}: BrandMarkProps) {
  const textColor = variant === "dark" ? "text-[#F8FAFC]" : "text-[#0F172A]";
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <VoltGuardLogoIcon size={size} className="shadow-sm" />
      {showWordmark && (
        <span className={`text-[15px] font-bold tracking-tight ${textColor}`}>
          VoltGuard
          <span className="ml-1 font-semibold text-[#16A34A]">Ops</span>
        </span>
      )}
    </span>
  );
}
