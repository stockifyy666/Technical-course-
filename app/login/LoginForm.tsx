"use client";
import { LuArrowRight, LuEye, LuEyeOff } from "react-icons/lu";
import { useActionState, useState } from "react";
import { login } from "@/app/actions/auth";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@school.com" className="field" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" placeholder="••••••••" className="field pr-16" />
          <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-3 my-auto grid h-8 place-items-center rounded-lg px-2 text-xs font-semibold text-violet-300 hover:bg-white/5">
            {show ? <LuEyeOff className="size-4" /> : <LuEye className="size-4" />}
          </button>
        </div>
      </div>
      {state?.error && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{state.error}</p>
      )}
      <button disabled={pending} className="btn btn-primary w-full !py-3.5 text-base">
        {pending ? "Signing in…" : <>Sign in <LuArrowRight className="size-4" /></>}
      </button>
    </form>
  );
}
