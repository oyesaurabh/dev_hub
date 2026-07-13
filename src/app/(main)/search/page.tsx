"use client";

import PageHead from "@/components/page-components/Pagehead";
import VerifiedBadge from "@/components/page-components/VerifiedBadge";
import { useSearchUsers } from "@/hooks/useUser";
import MenuButton from "@/layout/MenuButton";
import { Search as SearchIcon, UserRoundSearch, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, useEffect, useRef, useState } from "react";

const MINIMUM_QUERY_LENGTH = 3;
const SEARCH_DELAY = 350;

function useDebouncedValue<T>(value: T, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timeout);
  }, [delay, value]);

  return debouncedValue;
}

const SearchResultSkeleton = () => (
  <div className="flex animate-pulse items-center gap-3 px-4 py-3 sm:px-6">
    <div className="size-12 shrink-0 rounded-xl bg-zinc-800" />
    <div className="flex-1 space-y-2">
      <div className="h-4 w-32 rounded bg-zinc-800" />
      <div className="h-3 w-24 rounded bg-zinc-800" />
    </div>
  </div>
);

export default function Search() {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const normalizedInput = input.trim().replace(/^@/, "");
  const debouncedQuery = useDebouncedValue(normalizedInput, SEARCH_DELAY);
  const canSearch = normalizedInput.length >= MINIMUM_QUERY_LENGTH;
  const isWaitingToSearch = canSearch && normalizedInput !== debouncedQuery;
  const { data, isFetching, isError, refetch } = useSearchUsers(debouncedQuery);
  const users = data?.users ?? [];

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInput(event.target.value.replace(/\s/g, ""));
  };

  const clearSearch = () => {
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <>
      <PageHead
        title="Search | Devhub"
        description="Find people on Devhub by their user handle."
      />

      <header className="sticky top-0 z-20 border-b border-zinc-800 bg-black/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <div className="mb-3 flex items-center gap-3">
          <MenuButton />
          <div>
            <h1 className="text-lg font-semibold text-white/95">Search</h1>
            <p className="text-xs text-zinc-500">Find people by user handle</p>
          </div>
        </div>

        <div className="relative">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-zinc-500"
          />
          <input
            ref={inputRef}
            value={input}
            onChange={handleChange}
            type="search"
            inputMode="search"
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
            placeholder="Search @userhandle"
            aria-label="Search people by user handle"
            className="h-12 w-full rounded-xl border border-zinc-700 bg-zinc-900/80 pl-11 pr-11 text-[15px] text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {input && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {!canSearch && normalizedInput.length > 0 && (
          <p className="mt-2 text-xs text-zinc-500" aria-live="polite">
            Type {MINIMUM_QUERY_LENGTH - normalizedInput.length} more{" "}
            {MINIMUM_QUERY_LENGTH - normalizedInput.length === 1
              ? "character"
              : "characters"}
            .
          </p>
        )}
      </header>

      <main className="pb-24 md:pb-8">
        {!canSearch ? (
          <div className="flex min-h-[52vh] flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-primary">
              <UserRoundSearch className="size-7" />
            </div>
            <h2 className="font-semibold text-zinc-100">Find your people</h2>
            <p className="mt-1.5 max-w-xs text-sm leading-6 text-zinc-500">
              Enter at least 3 characters from a user handle to start searching.
            </p>
          </div>
        ) : isWaitingToSearch || isFetching ? (
          <div aria-label="Searching for users" aria-live="polite">
            {[0, 1, 2, 3].map((item) => (
              <SearchResultSkeleton key={item} />
            ))}
          </div>
        ) : isError ? (
          <div className="flex min-h-[45vh] flex-col items-center justify-center px-6 text-center">
            <h2 className="font-semibold text-zinc-100">Search unavailable</h2>
            <p className="mt-1.5 max-w-xs text-sm text-zinc-500">
              We couldn&apos;t load the results. Please try again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 cursor-pointer rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Try again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex min-h-[45vh] flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-500">
              <SearchIcon className="size-6" />
            </div>
            <h2 className="font-semibold text-zinc-100">No users found</h2>
            <p className="mt-1.5 max-w-xs text-sm leading-6 text-zinc-500">
              No handle matches &ldquo;@{debouncedQuery}&rdquo;. Check the spelling
              or try another search.
            </p>
          </div>
        ) : (
          <section aria-label="Search results">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3 sm:px-6">
              <h2 className="text-sm font-semibold text-zinc-200">People</h2>
              <span className="text-xs text-zinc-500">
                {users.length} {users.length === 1 ? "result" : "results"}
              </span>
            </div>

            <div className="divide-y divide-zinc-800/80">
              {users.map((user) => (
                <Link
                  key={user._id}
                  href={`/${user.username}`}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-zinc-900/70 focus-visible:bg-zinc-900/70 focus-visible:outline-none sm:px-6"
                >
                  <Image
                    src={user.profileImg || "/img/pfp/default.webp"}
                    alt={`${user.fullName}'s profile picture`}
                    width={52}
                    height={52}
                    className="size-12 shrink-0 rounded-xl bg-white object-cover ring-1 ring-white/10 transition group-hover:brightness-90"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate font-semibold text-zinc-100 group-hover:underline">
                        {user.fullName}
                      </p>
                      {user.isVerified && <VerifiedBadge />}
                    </div>
                    <p className="truncate text-sm text-zinc-400">
                      @{user.username}
                    </p>
                    {user.bio && (
                      <p className="mt-1 line-clamp-1 text-sm text-zinc-500">
                        {user.bio}
                      </p>
                    )}
                  </div>

                  <span className="shrink-0 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition group-hover:border-zinc-600 group-hover:bg-zinc-800 group-hover:text-white">
                    View
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
