"use client";

import { useState } from "react";
import { RankedCve, WEIGHTS } from "@/lib/rankings";

/** One signal of the breakdown: its value, its weight and what it adds to the score. */
function Signal({
  label,
  value,
  weight,
  contribution,
}: {
  label: string;
  value: string;
  weight: number;
  contribution: number;
}) {
  return (
    <div className="rounded-md border border-zinc-200 p-3 dark:border-zinc-800">
      <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
      <dd className="mt-1 text-xs text-zinc-500">
        weight {weight.toFixed(2)} → adds {contribution.toFixed(3)}
      </dd>
      <dd
        aria-hidden="true"
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        <div
          className="h-full rounded-full bg-blue-600"
          style={{ width: `${Math.min(100, (contribution / weight) * 100)}%` }}
        />
      </dd>
    </div>
  );
}

function Breakdown({ cve }: { cve: RankedCve }) {
  const kev = cve.kev ? 1 : 0;
  const relevance = cve.relevance ? 1 : 0;
  return (
    <div className="px-4 pb-5 pt-1">
      {cve.description && (
        <p className="mb-4 max-w-3xl text-sm text-zinc-700 dark:text-zinc-300">
          {cve.description}
        </p>
      )}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Signal
          label="CVSS"
          value={`${(cve.cvss * 10).toFixed(1)} / 10`}
          weight={WEIGHTS.cvss}
          contribution={WEIGHTS.cvss * cve.cvss}
        />
        <Signal
          label="KEV"
          value={cve.kev ? "Yes" : "No"}
          weight={WEIGHTS.kev}
          contribution={WEIGHTS.kev * kev}
        />
        <Signal
          label="EPSS"
          value={`${(cve.epss * 100).toFixed(1)}%`}
          weight={WEIGHTS.epss}
          contribution={WEIGHTS.epss * cve.epss}
        />
        <Signal
          label="Relevance"
          value={cve.relevance ? "In your profile" : "Not in profile"}
          weight={WEIGHTS.relevance}
          contribution={WEIGHTS.relevance * relevance}
        />
      </dl>
      <p className="mt-3 text-xs text-zinc-500">
        Score = 0.15 × CVSS + 0.30 × KEV + 0.30 × EPSS + 0.25 × Relevance ={" "}
        {cve.score.toFixed(3)}
      </p>
    </div>
  );
}

/** The ranked CVEs. Click a row (or press Enter on its CVE ID) to open its breakdown. */
export default function RankingsTable({ rows }: { rows: RankedCve[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900">
          <tr>
            <th scope="col" className="w-12 px-4 py-3">
              #
            </th>
            <th scope="col" className="px-4 py-3">
              CVE ID
            </th>
            <th scope="col" className="px-4 py-3">
              Score
            </th>
            <th scope="col" className="px-4 py-3">
              Explanation
            </th>
          </tr>
        </thead>
        {rows.map((cve, index) => {
          const open = openId === cve.cve_id;
          const panelId = `breakdown-${cve.cve_id}`;
          return (
            <tbody
              key={cve.cve_id}
              className="border-t border-zinc-200 dark:border-zinc-800"
            >
              <tr
                onClick={() => setOpenId(open ? null : cve.cve_id)}
                className="cursor-pointer align-top hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <td className="px-4 py-3 text-zinc-500">{index + 1}</td>
                <th
                  scope="row"
                  className="whitespace-nowrap px-4 py-3 text-left font-mono font-medium"
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    className="flex items-center gap-2 whitespace-nowrap rounded text-left focus:outline-none focus:ring-2 focus:ring-blue-600/40"
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-block text-zinc-400 transition-transform ${
                        open ? "rotate-90" : ""
                      }`}
                    >
                      ▸
                    </span>
                    {cve.cve_id}
                  </button>
                </th>
                <td className="px-4 py-3 font-mono tabular-nums">
                  {cve.score.toFixed(3)}
                </td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                  {cve.explanation}
                </td>
              </tr>
              {open && (
                <tr id={panelId} className="bg-zinc-50 dark:bg-zinc-900/50">
                  <td />
                  <td colSpan={3}>
                    <Breakdown cve={cve} />
                  </td>
                </tr>
              )}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
