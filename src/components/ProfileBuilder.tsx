"use client";

import { useState } from "react";
import {
  ProfileItem,
  normaliseName,
  validateItem,
} from "@/lib/rankings";

interface Props {
  items: ProfileItem[];
  onChange: (items: ProfileItem[]) => void;
}

/** A form to add vendor/product pairs to the technology profile, and the list so far. */
export default function ProfileBuilder({ items, onChange }: Props) {
  const [vendor, setVendor] = useState("");
  const [product, setProduct] = useState("");
  const [error, setError] = useState<string | null>(null);

  function add(event: React.FormEvent) {
    event.preventDefault();
    const item = {
      vendor: normaliseName(vendor),
      product: normaliseName(product),
    };
    const problem = validateItem(item.vendor, item.product, items);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    onChange([...items, item]);
    setVendor("");
    setProduct("");
  }

  const input =
    "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm " +
    "placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none " +
    "focus:ring-2 focus:ring-blue-600/30 dark:border-zinc-700 dark:bg-zinc-900";

  return (
    <section aria-labelledby="profile-heading">
      <h2 id="profile-heading" className="text-base font-semibold">
        Technology profile
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        The products your organisation runs. CVEs that affect them are ranked
        higher. Use CPE names, for example vendor <em>fortinet</em>, product{" "}
        <em>fortios</em>.
      </p>

      <form onSubmit={add} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 text-sm">
          <span className="mb-1 block font-medium">Vendor</span>
          <input
            className={input}
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            placeholder="fortinet"
            autoComplete="off"
          />
        </label>
        <label className="flex-1 text-sm">
          <span className="mb-1 block font-medium">Product</span>
          <input
            className={input}
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            placeholder="fortios"
            autoComplete="off"
          />
        </label>
        <button
          type="submit"
          className="self-end rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          Add
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">
          No products yet. Without a profile, no CVE counts as relevant.
        </p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {items.map((item) => (
            <li
              key={`${item.vendor}:${item.product}`}
              className="flex items-center gap-2 rounded-full border border-zinc-300 py-1 pl-3 pr-1 text-sm dark:border-zinc-700"
            >
              <span>
                <span className="text-zinc-500">{item.vendor}</span>{" "}
                <span className="font-medium">{item.product}</span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${item.vendor} ${item.product}`}
                onClick={() => onChange(items.filter((i) => i !== item))}
                className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
