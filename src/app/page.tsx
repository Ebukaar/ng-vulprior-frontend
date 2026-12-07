"use client";

import { useRef, useState } from "react";
import ProfileBuilder from "@/components/ProfileBuilder";
import RankingsTable from "@/components/RankingsTable";
import {
  DEFAULT_AS_OF,
  ProfileItem,
  RankedCve,
  fetchRankings,
} from "@/lib/rankings";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; asOf: string; profileSize: number; rows: RankedCve[] };

export default function Home() {
  const [items, setItems] = useState<ProfileItem[]>([]);
  const [asOf, setAsOf] = useState(DEFAULT_AS_OF);
  const [state, setState] = useState<State>({ status: "idle" });
  const latest = useRef<AbortController | null>(null);

  async function load() {
    latest.current?.abort(); // a newer click replaces an unfinished request
    const controller = new AbortController();
    latest.current = controller;
    setState({ status: "loading" });
    try {
      const rows = await fetchRankings(asOf, items, controller.signal);
      setState({ status: "done", asOf, profileSize: items.length, rows });
    } catch (error) {
      if (controller.signal.aborted) return;
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Request failed.",
      });
    }
  }

  const loading = state.status === "loading";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">NG-VulPrior</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Which vulnerabilities should you fix first? CVEs are ranked by
          severity, known exploitation, exploit likelihood and whether they
          affect your technology.
        </p>
      </header>

      <div className="mt-8">
        <ProfileBuilder items={items} onChange={setItems} />
      </div>

      <section className="mt-8 flex flex-wrap items-end gap-4">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Rank as of</span>
          <input
            type="date"
            value={asOf}
            onChange={(e) => setAsOf(e.target.value)}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <button
          type="button"
          onClick={load}
          disabled={loading || !asOf}
          className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-zinc-950"
        >
          {loading ? "Ranking…" : "Get Rankings"}
        </button>
      </section>

      <section className="mt-8" aria-live="polite">
        {state.status === "error" && (
          <p
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            {state.message}
          </p>
        )}

        {state.status === "done" && (
          <>
            <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
              Top {state.rows.length} on {state.asOf} ·{" "}
              {state.profileSize === 0
                ? "no profile"
                : `${state.profileSize} product${state.profileSize === 1 ? "" : "s"} in profile`}{" "}
              · {state.rows.filter((r) => r.relevance).length} affect your
              profile · {state.rows.filter((r) => r.kev).length} actively
              exploited
            </p>
            {state.rows.length === 0 ? (
              <p className="text-sm text-zinc-500">
                No CVEs found for this date.
              </p>
            ) : (
              <RankingsTable rows={state.rows} />
            )}
          </>
        )}
      </section>
    </main>
  );
}
