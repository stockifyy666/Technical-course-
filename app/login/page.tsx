import { LuTarget, LuZap, LuChartColumn } from "react-icons/lu";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import Logo from "@/components/Logo";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const profile = await getProfile();
  if (profile) redirect(profile.role === "admin" ? "/admin" : "/student");

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      {/* Showcase panel */}
      <section className="relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div className="relative">
          <div className="absolute -left-10 -top-24 size-72 rounded-full bg-fuchsia-600/30 blur-3xl" />
          <h1 className="relative text-5xl font-extrabold leading-[1.05] tracking-tight xl:text-6xl">
            Test smarter.<br /><span className="text-gradient">Score brighter.</span>
          </h1>
          <p className="relative mt-5 max-w-md text-lg text-white/60">
            Every student gets a unique set of 20 questions. Results land instantly — for them and for you.
          </p>
          <div className="relative mt-10 grid max-w-md gap-3">
            {[[LuTarget, "Randomized papers", "No two students see the same test"],
              [LuZap, "Instant results", "Auto-graded the moment they submit"],
              [LuChartColumn, "Instructor dashboard", "Every score, every answer, one place"]].map(([Icon, t, d], k) => (
              <div key={t as string} className="glass animate-float flex items-center gap-4 !rounded-2xl p-4" style={{ animationDelay: `${k * 0.8}s` }}>
                <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 text-violet-200"><Icon className="size-5" /></span>
                <div><p className="font-semibold">{t as string}</p><p className="text-sm text-white/50">{d as string}</p></div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-white/40">© {new Date().getFullYear()} Stockifyy Technical Analysis Course</p>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center p-5 sm:p-10">
        <div className="glass animate-rise w-full max-w-md p-7 sm:p-10">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
          <p className="mt-2 text-white/55">Sign in with the account your instructor gave you.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
