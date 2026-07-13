"use client";

import { useGetPosts } from "@/hooks";
import { PostStructure } from "@/components/page-components";
import { PostSkeleton } from "@/components/skeletons";
import { NoPost } from "@/components/not-available";
import { Button } from "@/components/ui/button";
import { Post } from "@/types/Post";
import { Loader2, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

const GetPosts = () => {
  const {
    data,
    isLoading,
    isError,
    isFetchNextPageError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useGetPosts();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const posts = useMemo(() => {
    const uniquePosts = new Map<string, Post>();

    data?.pages.forEach((page) => {
      page.posts.forEach((post) => uniquePosts.set(post._id, post));
    });

    return Array.from(uniquePosts.values());
  }, [data]);

  useEffect(() => {
    const loadMoreElement = loadMoreRef.current;

    if (
      !loadMoreElement ||
      !hasNextPage ||
      isFetchNextPageError ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: "400px 0px" }
    );

    observer.observe(loadMoreElement);

    return () => observer.disconnect();
  }, [
    fetchNextPage,
    hasNextPage,
    isFetchNextPageError,
    isFetchingNextPage,
  ]);

  if (isLoading) {
    return (
      <section>
        <div>
          <div className="flex flex-col">
            {Array.from({ length: 2 }).map((_, i) => (
              <PostSkeleton key={i} />
            ))}
          </div>
          <div className="flex flex-row items-center justify-center py-4">
            <Loader2 className="animate-spin text-gray-600" />
          </div>
        </div>
      </section>
    );
  }

  if (isError && posts.length === 0) {
    return (
      <section className="flex flex-col items-center gap-3 px-6 py-12 text-center">
        <p className="text-sm text-muted-foreground">
          We couldn&apos;t load this feed. Check your connection and try again.
        </p>
        <Button variant="outline" onClick={() => void refetch()}>
          <RefreshCw />
          Try again
        </Button>
      </section>
    );
  }

  if (posts.length === 0) return <NoPost />;

  return (
    <>
      {posts.map((post) => (
        <PostStructure key={post._id} post={post} />
      ))}

      {hasNextPage ? (
        <div ref={loadMoreRef} className="flex justify-center px-4 py-6">
          <Button
            variant="outline"
            className="min-w-40 rounded-full"
            disabled={isFetchingNextPage}
            onClick={() => void fetchNextPage()}
          >
            {isFetchingNextPage ? (
              <>
                <Loader2 className="animate-spin" />
                Loading posts
              </>
            ) : isFetchNextPageError ? (
              <>
                <RefreshCw />
                Try loading again
              </>
            ) : (
              "Load more posts"
            )}
          </Button>
        </div>
      ) : (
        <p className="px-4 py-6 text-center text-sm text-muted-foreground">
          You&apos;re all caught up
        </p>
      )}
    </>
  );
};

export default GetPosts;
