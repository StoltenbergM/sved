"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Hjem", icon: "🏠" },
  { href: "/rangliste", label: "Rangliste", icon: "🏆" },
  { href: "/log", label: "Log", icon: "+", primary: true },
  { href: "/maal", label: "Mål", icon: "🎯" },
  { href: "/profil", label: "Profil", icon: "👤" },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/90 backdrop-blur">
      <ul className="mx-auto grid max-w-lg grid-cols-5 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {ITEMS.map((it) => {
          const active = it.href === "/" ? path === "/" : path.startsWith(it.href);
          return (
            <li key={it.href} className="flex justify-center">
              {it.primary ? (
                <Link
                  href={it.href}
                  aria-label="Log aktivitet"
                  className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-3xl font-bold text-bg shadow-[0_4px_20px_rgba(216,173,87,0.35)] active:scale-95"
                >
                  {it.icon}
                </Link>
              ) : (
                <Link
                  href={it.href}
                  className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] ${active ? "text-gold" : "text-mute"}`}
                >
                  <span className={`text-xl ${active ? "" : "opacity-70 grayscale"}`}>{it.icon}</span>
                  {it.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
