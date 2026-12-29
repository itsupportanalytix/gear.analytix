import { Boxes, Search, UserRound, X } from "lucide-react";
import { useState } from "react";

import { useGlobalSearch } from "../../hooks/useGlobalSearch";

export function GlobalSearch({ onSelectAsset, onSelectEmployee }) {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const query = useGlobalSearch(term);

  const results = query.data
    ? [
        ...query.data.assets,
        ...query.data.employees,
        ...query.data.assignments,
      ]
    : [];

  function selectResult(result) {
    if (result.type === "asset" || result.type === "assignment") {
      if (result.asset) {
        onSelectAsset(result.asset);
      } else if (result.employee) {
        onSelectEmployee(result.employee);
      }
    } else if (result.employee) {
      onSelectEmployee(result.employee);
    }
    setOpen(false);
    setTerm("");
  }

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={term}
        onChange={(event) => {
          setTerm(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search"
        className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-9 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
      {term && (
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted"
          onClick={() => {
            setTerm("");
            setOpen(false);
          }}
          aria-label="Clear global search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {open && term.trim().length >= 2 && (
        <div className="absolute right-0 top-11 z-[80] w-[calc(100vw-1.5rem)] max-w-md rounded-xl border border-border bg-card shadow-xl sm:w-full">
          {query.isLoading ? (
            <p className="px-4 py-5 text-sm text-muted-foreground">
              Searching…
            </p>
          ) : query.error ? (
            <p className="px-4 py-5 text-sm text-red-600">
              {query.error.message}
            </p>
          ) : results.length === 0 ? (
            <p className="px-4 py-5 text-sm text-muted-foreground">
              No matches.
            </p>
          ) : (
            <div className="max-h-80 overflow-y-auto p-2">
              {results.map((result) => {
                const Icon =
                  result.type === "employee" ? UserRound : Boxes;
                return (
                  <button
                    key={result.id}
                    type="button"
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-muted"
                    onClick={() => selectResult(result)}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {result.label}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {result.type === "assignment"
                          ? "Assignment · "
                          : result.type === "employee"
                            ? "Employee · "
                            : "Asset · "}
                        {result.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
