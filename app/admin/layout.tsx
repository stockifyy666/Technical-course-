import { requireRole } from "@/lib/auth";
import Logo from "@/components/Logo";
import NavLinks from "@/components/NavLinks";
import LogoutButton from "@/components/LogoutButton";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await requireRole("admin");
  return (
    <div className="lg:flex">
      <aside className="sticky top-0 z-20 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl lg:h-dvh lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-6">
        <div className="flex items-center justify-between p-4 lg:p-0">
          <Logo small />
          <div className="lg:hidden"><LogoutButton /></div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-10 lg:flex-col lg:px-0">
          <NavLinks />
        </nav>
        <div className="glass mt-auto hidden !rounded-2xl p-4 lg:absolute lg:bottom-6 lg:left-6 lg:right-6 lg:block">
          <p className="text-xs uppercase tracking-widest text-white/40">Instructor</p>
          <p className="mt-1 truncate font-semibold">{me.full_name || "Admin"}</p>
          <p className="truncate text-sm text-white/50">{me.email}</p>
          <div className="mt-3"><LogoutButton /></div>
        </div>
      </aside>
      <main className="w-full min-w-0 flex-1 p-4 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
