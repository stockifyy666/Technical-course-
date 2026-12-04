"use client";
import { LuWandSparkles, LuUserPlus } from "react-icons/lu";
import { useActionState, useEffect, useRef } from "react";
import { createStudent } from "@/app/actions/admin";

function randomPassword() {
  const c = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint32Array(10)), (n) => c[n % c.length]).join("");
}

export default function CreateStudentForm() {
  const [state, action, pending] = useActionState(createStudent, undefined);
  const ref = useRef<HTMLFormElement>(null);
  const pw = useRef<HTMLInputElement>(null);
  useEffect(() => { if (state?.success) ref.current?.reset(); }, [state]);

  return (
    <form ref={ref} action={action} className="glass space-y-4 p-5 sm:p-7">
      <h2 className="text-lg font-bold">Create student account</h2>
      <div><label className="label">Full name</label><input name="full_name" required className="field" placeholder="Ayesha Khan" /></div>
      <div><label className="label">Email</label><input name="email" type="email" required className="field" placeholder="ayesha@school.com" /></div>
      <div>
        <label className="label">Password</label>
        <div className="flex gap-2">
          <input ref={pw} name="password" required minLength={6} className="field" placeholder="min 6 characters" />
          <button type="button" className="btn btn-ghost shrink-0" onClick={() => { if (pw.current) pw.current.value = randomPassword(); }}><LuWandSparkles className="size-4" /> Generate</button>
        </div>
      </div>
      {state?.error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{state.error}</p>}
      {state?.success && <p className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{state.success}</p>}
      <button disabled={pending} className="btn btn-primary w-full">{pending ? "Creating…" : <><LuUserPlus className="size-4" /> Create account</>}</button>
    </form>
  );
}
