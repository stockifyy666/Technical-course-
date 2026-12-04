"use client";
import { LuLayoutDashboard, LuUsers, LuListChecks, LuChartLine } from "react-icons/lu";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview", Icon: LuLayoutDashboard },
  { href: "/admin/students", label: "Students", Icon: LuUsers },
  { href: "/admin/questions", label: "MCQs", Icon: LuListChecks },
  { href: "/admin/results", label: "Results", Icon: LuChartLine },
];

export default function NavLinks() {
  const path = usePathname();
  return (
    <>
      {links.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition
              ${active ? "bg-gradient-to-r from-violet-600/80 to-fuchsia-600/60 text-white shadow-lg shadow-fuchsia-900/30" : "text-white/60 hover:bg-white/5 hover:text-white"}`}>
            <l.Icon className="size-[18px]" />
            {l.label}
          </Link>
        );
      })}
    </>
  );
}
