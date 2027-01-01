"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "./BrandMark";

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Ecosystem", href: "/#ecosystem" },
    { label: "Live Console", href: "/console" },
    { label: "Partner View", href: "/partner" },
    { label: "Architecture", href: "/architecture" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full px-4 pt-4 sm:px-6">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-[#E2E8E5]/90 bg-white/88 px-4 py-2.5 shadow-[0_8px_30px_rgb(15,23,42,0.06)] backdrop-blur-xl sm:px-6"
        aria-label="Primary navigation"
      >
        <Link href="/" className="shrink-0">
          <BrandMark variant="light" size={28} />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                ? false
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-emerald-50 text-emerald-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/partner"
            className="hidden rounded-full px-3 py-1.5 text-[13px] font-medium text-slate-600 transition hover:text-slate-950 sm:inline-flex"
          >
            Partner App
          </Link>
          <Link
            href="/console"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-all hover:bg-slate-800 hover:shadow-md active:scale-[0.98]"
          >
            Launch Console
            <ArrowUpRight className="h-3.5 w-3.5 text-[#22C55E]" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
