import { signOut } from "@/auth";

export function SignOutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/admin/login" });
      }}
    >
      <button
        type="submit"
        className="rounded-full border border-cyan-300 px-4 py-2 text-sm font-semibold text-cyan-100 hover:bg-white/10"
      >
        Sign out
      </button>
    </form>
  );
}
