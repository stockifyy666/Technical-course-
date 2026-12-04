import { requireRole } from "@/lib/auth";
import Logo from "@/components/Logo";
import LogoutButton from "@/components/LogoutButton";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const me = await requireRole("student");
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-4 p-4 sm:px-8 lg:px-10">
          <Logo small />
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{me.full_name}</p>
              <p className="text-xs text-white/50">{me.email}</p>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="w-full p-4 sm:p-8 lg:p-10">{children}</main>
    </>
  );
}
