"use client";
import { useTransition } from "react";
// import { useTransition } from "react";

export default function ConfirmButton({ action, message, children, className = "btn btn-danger !px-3 !py-1.5 text-xs" }:
  { action: () => Promise<void>; message: string; children: React.ReactNode; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button disabled={pending} className={className}
      onClick={() => { if (confirm(message)) start(() => action()); }}>
      {pending ? "…" : children}
    </button>   
  );
}
