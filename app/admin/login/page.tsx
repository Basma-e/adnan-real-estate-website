import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";

export const dynamic = "force-dynamic";

function errorMessage(error?: string) {
  if (!error) return null;
  if (error === "CredentialsSignin") return "That email or password does not match.";
  return "Sign-in could not be completed. Try again.";
}

async function authenticate(formData: FormData) {
  "use server";
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/admin/login?error=CredentialsSignin");
    }
    throw error;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/admin");

  const params = await searchParams;
  const rawError = Array.isArray(params.error) ? params.error[0] : params.error;
  const message = errorMessage(rawError);

  return (
    <div className="flex min-h-full items-center justify-center bg-[#0c2340] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 text-slate-900 shadow-xl sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">Admin</p>
        <h1 className="mt-2 text-2xl font-semibold text-[#0c2340]">Sign in</h1>
        <p className="mt-2 text-sm text-slate-600">Manage listings, leads, and testimonials.</p>

        <p className="mt-4 rounded-2xl bg-cyan-50 px-3 py-3 text-sm leading-6 text-slate-700">
          Local learning login: adnan@sable.example / sable-admin. Change ADMIN_EMAIL and
          ADMIN_PASSWORD before launch.
        </p>

        {message ? (
          <p className="mt-4 rounded-2xl bg-rose-50 px-3 py-3 text-sm text-rose-700">{message}</p>
        ) : null}

        <form action={authenticate} className="mt-6 grid gap-4">
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Email
            <input
              name="email"
              type="email"
              autoComplete="username"
              required
              className="rounded-xl border border-slate-300 px-3 py-2 text-base outline-none ring-cyan-400 focus:ring-2"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="rounded-xl border border-slate-300 px-3 py-2 text-base outline-none ring-cyan-400 focus:ring-2"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-[#0c2340] px-5 py-3 text-sm font-semibold text-white hover:bg-[#16345c]"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
