import { LuSquareCheckBig } from "react-icons/lu";
export default function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={`${small ? "size-9" : "size-11"} grid place-items-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-fuchsia-500/30`}>
        <LuSquareCheckBig className="size-5 text-white" strokeWidth={2.4} />
      </div>
      <div className="leading-tight">
        <p className={`${small ? "text-lg" : "text-xl"} font-extrabold tracking-tight`}>Stock<span className="text-gradient">ifyy</span></p>
        <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-white/50">Technical Analysis Course</p>
      </div>
    </div>
  );
}
