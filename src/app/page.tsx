import { redirect } from "next/navigation";

export default function Home() {

  const stats = [
    { label: "Active arrivals", value: "24", detail: "3 urgent" },
    { label: "Issued tokens", value: "86", detail: "12 pending" },
    { label: "Turnaround", value: "14m", detail: "avg. response" },
  ];

  const tasks = [
    "Review incoming MRO arrivals",
    "Confirm token issuance for urgent cases",
    "Check queue status before the next shift",
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(15,118,110,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#eef2ff_100%)] text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:px-8 lg:px-10">
        <section className="rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/75">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 inline-flex rounded-full bg-teal-100 px-3 py-1 text-sm font-medium text-teal-700 dark:bg-teal-900/50 dark:text-teal-300">
                Hospital operations dashboard
              </p>
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Keep every arrival, token, and handoff on track.
              </h1>
              <p className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">
                This frontend is now ready for a real hospital workflow view
                with live status, queues, and streamlined operations.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Current shift
              </p>
              <p className="mt-1 text-2xl font-semibold">08:00 - 16:00</p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {stat.label}
              </p>
              <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
              <p className="mt-1 text-sm text-teal-600 dark:text-teal-400">
                {stat.detail}
              </p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Today&apos;s priorities</h2>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                On track
              </span>
            </div>
            <ul className="mt-5 space-y-3">
              {tasks.map((task) => (
                <li
                  key={task}
                  className="flex items-start gap-3 rounded-2xl bg-zinc-50 px-4 py-3 dark:bg-zinc-900"
                >
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-teal-500" />
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">
                    {task}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-xl font-semibold">Quick actions</h2>
            <div className="mt-5 flex flex-col gap-3">
              <a
                href="/doctor/login"
                className="rounded-2xl bg-zinc-900 px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                Doctor sign in
              </a>
              <a
                href="/mro/login"
                className="rounded-2xl border border-zinc-200 px-4 py-3 text-center text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                MRO sign in
              </a>
              <a
                href="/doctor"
                className="rounded-2xl border border-zinc-200 px-4 py-3 text-center text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                Open doctor dashboard
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
