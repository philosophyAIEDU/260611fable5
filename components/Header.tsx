"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ApiKeyModal from "./ApiKeyModal";
import { getApiKey } from "@/lib/storage";

const NAV = [
  { href: "/teacher/dashboard", label: "교사" },
  { href: "/student/dashboard", label: "학생" },
];

export default function Header() {
  const pathname = usePathname();
  const [modalOpen, setModalOpen] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const sync = () => setHasKey(Boolean(getApiKey()));
    sync();
    window.addEventListener("tp-apikey-changed", sync);
    return () => window.removeEventListener("tp-apikey-changed", sync);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-primary/10 bg-primary text-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">💪</span>
          <span className="font-display text-lg font-bold">
            생각하는 <span className="text-accent">힘</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV.map((item) => {
            const active = pathname?.startsWith(
              item.href.split("/").slice(0, 2).join("/")
            );
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-bold transition ${
                  active
                    ? "bg-accent text-primary"
                    : "text-white/80 hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={() => setModalOpen(true)}
            aria-label="API 키 설정"
            className="ml-1 flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-white/80 transition hover:bg-white/10"
          >
            ⚙️
            <span
              className={`hidden h-2 w-2 rounded-full sm:block ${
                hasKey ? "bg-success" : "bg-warning"
              }`}
              title={hasKey ? "API 키 연결됨" : "API 키 필요"}
            />
          </button>
        </nav>
      </div>
      <ApiKeyModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </header>
  );
}
