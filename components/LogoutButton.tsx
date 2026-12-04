import { LuLogOut } from "react-icons/lu";
import { logout } from "@/app/actions/auth";
export default function LogoutButton() {
  return (
    <form action={logout}>
      <button className="btn btn-ghost !px-3 !py-2 text-xs"><LuLogOut className="size-3.5" /> Log out</button>
    </form>
  );
}
