"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const DEBOUNCE_MS = 400;

type StudentsSearchBarProps = {
  initialSearch: string;
};

const StudentsSearchBar = ({ initialSearch }: StudentsSearchBarProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialSearch);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setValue(initialSearch);
    setIsDebouncing(false);
  }, [initialSearch]);

  useEffect(() => {
    const trimmed = value.trim();
    const trimmedInitial = initialSearch.trim();

    if (trimmed === trimmedInitial) {
      setIsDebouncing(false);
      return;
    }

    setIsDebouncing(true);
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) {
        params.set("search", trimmed);
      } else {
        params.delete("search");
      }

      const queryString = params.toString();
      startTransition(() => {
        router.replace(queryString ? `${pathname}?${queryString}` : pathname);
      });
      setIsDebouncing(false);
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [value, initialSearch, pathname, router, searchParams]);

  const isSearching = isDebouncing || isPending;

  return (
    <div className="relative max-w-md">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by name, email, or username..."
        aria-label="Search students"
        className={cn(
          "border-slate-700 bg-slate-900/60 pl-9 text-slate-100 placeholder:text-slate-500",
          isSearching && "pr-9",
        )}
      />
      {isSearching ? (
        <Loader2
          className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-violet-400"
          aria-hidden
        />
      ) : null}
    </div>
  );
};

export default StudentsSearchBar;
