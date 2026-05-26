import Link from "next/link";
import { auth } from "@/auth";
import { signInWithGoogle } from "@/lib/auth-actions";
import { HomeFeatures } from "@/components/home/HomeFeatures";

const careerDomains = ["CI/CD", "Cyber Security", "Cloud Engineering", "DevOps", "AI/ML", "Full Stack"];

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="space-y-16 pb-12 pt-6">
      <section className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/80 bg-white/70 px-4 py-2 text-sm font-medium text-cyan-700 shadow-sm backdrop-blur dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-200">
            <span className="h-2 w-2 rounded-full bg-cyan-500" />
            Career roadmap, evidence, and progress in one place
          </div>

          <div className="space-y-5">
            <h1 className="max-w-4xl text-5xl font-black tracking-tight text-slate-950 dark:text-white sm:text-6xl lg:text-7xl">
              Build your next career path with clarity.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              SkillPath turns career domains into structured phases, technologies, resources, notes, and projects so every learning milestone has proof and direction.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {session?.user ? (
              <Link href="/dashboard" className="interactive-ring inline-flex items-center justify-center rounded-2xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-soft dark:bg-white dark:text-slate-950">
                Open dashboard
              </Link>
            ) : (
              <form action={signInWithGoogle}>
                <button className="interactive-ring inline-flex w-full items-center justify-center rounded-2xl bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-soft dark:bg-white dark:text-slate-950 sm:w-auto">
                  Sign in with Google
                </button>
              </form>
            )}
            <Link href="/career-paths" className="interactive-ring inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white/75 px-6 py-3 text-sm font-bold text-slate-900 backdrop-blur dark:border-white/10 dark:bg-white/10 dark:text-white">
              Explore paths
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {careerDomains.map((domain) => (
              <span key={domain} className="rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-sm text-slate-600 backdrop-blur dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                {domain}
              </span>
            ))}
          </div>
        </div>

        <div className="glass-card relative overflow-hidden rounded-[2rem] p-5">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />
          <div className="rounded-[1.5rem] bg-slate-950 p-5 text-white shadow-2xl dark:bg-black/40">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Active roadmap</p>
                <h2 className="text-2xl font-black">CI/CD</h2>
              </div>
              <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-sm font-bold text-cyan-200">62%</span>
            </div>
            <div className="space-y-4">
              {[
                ["Build", "GitHub Actions", "Completed"],
                ["Test", "Playwright", "In Progress"],
                ["Deploy", "Docker + AWS", "In Progress"],
                ["Operate", "Kubernetes", "Not Started"]
              ].map(([layer, technology, status]) => (
                <div key={`${layer}-${technology}`} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{layer}</p>
                      <p className="mt-1 font-semibold">{technology}</p>
                    </div>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-200">{status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <HomeFeatures />
    </div>
  );
}
