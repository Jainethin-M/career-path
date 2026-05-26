import Image from "next/image";
import Link from "next/link";
import { auth } from "@/auth";
import { signInWithGoogle, signOutUser } from "@/lib/auth-actions";
import { canUploadCareerPaths } from "@/lib/authorization";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/career-paths", label: "Career paths" }
];

export async function Navbar() {
  const session = await auth();
  const canUpload = canUploadCareerPaths(session);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-slate-50/80 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/75">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-lg font-black text-white shadow-soft dark:bg-white dark:text-slate-950">S</span>
          <div>
            <p className="text-base font-black tracking-tight">SkillPath</p>
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">Career skill tracking</p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {session?.user && navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white">
              {link.label}
            </Link>
          ))}
          {canUpload && (
            <Link href="/admin/upload" className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white">
              Upload JSON
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {session?.user ? (
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white/70 py-1 pl-1 pr-3 dark:border-white/10 dark:bg-white/10 sm:flex">
                {session.user.image ? (
                  <Image src={session.user.image} alt={session.user.name ?? "User"} width={32} height={32} className="rounded-full" />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-cyan-100 text-sm font-bold text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-200">
                    {session.user.name?.charAt(0) ?? "U"}
                  </span>
                )}
                <span className="max-w-32 truncate text-sm font-semibold">{session.user.name}</span>
                {session.user.role === "admin" && (
                  <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[10px] font-black uppercase text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-200">Admin</span>
                )}
              </div>
              <form action={signOutUser}>
                <button className="interactive-ring rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-bold text-slate-900 dark:border-white/10 dark:bg-white/10 dark:text-white">Sign out</button>
              </form>
            </div>
          ) : (
            <form action={signInWithGoogle}>
              <button className="interactive-ring rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Google sign in</button>
            </form>
          )}
        </div>
      </nav>
    </header>
  );
}
