"use client";

import { useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { BlogVisibility } from "../types";

const DEBOUNCE_MS = 400;

type BlogSearchFilterProps = {
  initialSearch: string;
  initialVisibility: BlogVisibility;
  isLoading?: boolean;
  onFilterChange: (value: { search?: string; visibility: BlogVisibility }) => void;
};

const BlogSearchFilter = ({
  initialSearch,
  initialVisibility,
  isLoading = false,
  onFilterChange,
}: BlogSearchFilterProps) => {
  const [search, setSearch] = useState(initialSearch);
  const [visibility, setVisibility] = useState<BlogVisibility>(initialVisibility);
  const [isDebouncing, setIsDebouncing] = useState(false);

  useEffect(() => {
    setSearch(initialSearch);
    setVisibility(initialVisibility);
    setIsDebouncing(false);
  }, [initialSearch, initialVisibility]);

  useEffect(() => {
    const searchTrimmed = search.trim();
    const initialTrimmed = initialSearch.trim();
    const searchChanged = searchTrimmed !== initialTrimmed;
    const visibilityChanged = visibility !== initialVisibility;

    if (!searchChanged && !visibilityChanged) {
      setIsDebouncing(false);
      return;
    }

    setIsDebouncing(true);
    const timer = window.setTimeout(() => {
      onFilterChange({
        search: searchTrimmed || undefined,
        visibility,
      });
      setIsDebouncing(false);
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [
    search,
    visibility,
    initialSearch,
    initialVisibility,
    onFilterChange,
  ]);

  const isSearching = isDebouncing || isLoading;

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="relative w-full md:max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title, author, excerpt..."
          aria-label="Search blogs"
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

      <Select
        value={visibility}
        onValueChange={(value) => setVisibility(value as BlogVisibility)}
      >
        <SelectTrigger className="w-full border-slate-700 bg-slate-900/60 text-slate-100 md:w-[180px]">
          <SelectValue placeholder="Visibility" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="public">Public</SelectItem>
          <SelectItem value="private">Private</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default BlogSearchFilter;
