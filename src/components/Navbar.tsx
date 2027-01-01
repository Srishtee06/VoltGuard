"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { BrandMark } from "./BrandMark";

const JOIN_ITEMS = [
  { label: "Station Partner", href: "/join?role=station-partner" },
  { label: "Fleet Partner", href: "/join?role=fleet-partner" },
  { label: "Driver", href: "/join?role=driver" },
  { label: "Careers", href: "/join?role=careers" },
];

export function Navbar() {
  const pathname = usePathname();
  const [joinOpen, setJoinOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setJoinOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Safety Center", href: "/safety" },
    { label: "Live Console", href: "/console" },
    { label: "Partner View", href: "/partner" },
    { label: "Architecture", href: "/architecture" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full px-4 pt-4 sm:px-6">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-[#E2E8E5]/90 bg-white/90 px-4 py-2.5 shadow-[0_8px_30px_rgb(15,23,42,0.06)] backdrop-blur-xl sm:px-6"
        aria-label="Primary navigation"
      >
        <Link href="/" className="shrink-0">
          <BrandMark variant="light" size={28} />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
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

          {/* Join Our Network Dropdown matching Screenshot 2 */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setJoinOpen(true)}
            onMouseLeave={() => setJoinOpen(false)}
          >
            <button
              type="button"
              onClick={() => setJoinOpen((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                pathname.startsWith("/join") || joinOpen
                  ? "text-[#16C762] font-semibold"
                  : "text-slate-600 hover:text-slate-950"
              }`}
              aria-expanded={joinOpen}
              aria-haspopup="menu"
            >
              Join Our Network
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#0D25A8] transition-transform duration-200 ${
                  joinOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {joinOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full w-52 pt-2"
              >
                <div className="overflow-hidden rounded-2xl border border-[#E4E9F2] bg-white p-2 shadow-[0_16px_40px_rgba(13,37,168,0.12)]">
                  {JOIN_ITEMS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setJoinOpen(false)}
                      className="block rounded-xl px-4 py-2.5 text-[14px] font-semibold text-[#0D25A8] transition hover:bg-[#F1F5FF] hover:text-[#16C762]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/console"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0D25A8] px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-all hover:bg-[#0A1D8A] active:scale-[0.98]"
          >
            Launch Console
            <ArrowUpRight className="h-3.5 w-3.5 text-[#22C55E]" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
