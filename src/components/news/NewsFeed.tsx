import React, { useMemo, useState } from 'react';
import { useHackerNews } from '../../hooks/useHackerNews';
import { useBookmarks } from '../../hooks/useBookmarks';
import { StoryCategory } from '../../types/story';
import { Header } from '../layout/Header';
import { StoryList } from './StoryList';
import { ErrorState } from '../common/ErrorState';
import { ArrowDownAZ, Flame, Clock } from 'lucide-react';

type SortOption = 'default' | 'score' | 'newest';

export const NewsFeed: React.FC = () => {
  const [category, setCategory] = useState<StoryCategory>('top');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [displayCount, setDisplayCount] = useState(15);

  const {
    data: stories = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useHackerNews(category);

  const { isBookmarked, toggleBookmark } = useBookmarks();

  // Instant in-memory search over the 30 fetched stories
  const searchedStories = useMemo(() => {
    if (!searchQuery.trim()) return stories;
    const query = searchQuery.toLowerCase().trim();
    return stories.filter((story) => story.title.toLowerCase().includes(query));
  }, [stories, searchQuery]);

  // Sort by score or newest
  const sortedStories = useMemo(() => {
    const list = [...searchedStories];
    if (sortBy === 'score') {
      return list.sort((a, b) => (b.score || 0) - (a.score || 0));
    }
    if (sortBy === 'newest') {
      return list.sort((a, b) => b.time - a.time);
    }
    return list;
  }, [searchedStories, sortBy]);

  // Paginated/load more slice
  const visibleStories = useMemo(() => {
    if (searchQuery.trim()) return sortedStories; // Show all matching on search
    return sortedStories.slice(0, displayCount);
  }, [sortedStories, displayCount, searchQuery]);

  return (
    <div className="min-h-full flex flex-col">
      <Header
        title="Hacker News"
        subtitle="Discover what's happening across technology, engineering & startups."
        category={category}
        onCategoryChange={(cat) => {
          setCategory(cat);
          setDisplayCount(15);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery('')}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
        showFilters={true}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6">
        {isError ? (
          <ErrorState
            title="Unable to load stories"
            message={error instanceof Error ? error.message : 'Failed to connect to the Hacker News API.'}
            onRetry={() => refetch()}
          />
        ) : (
          <div className="bg-white dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 rounded-xl shadow-xs overflow-hidden">
            {/* Control Bar: Count & Sorting */}
            <div className="px-4 py-2.5 bg-neutral-50/70 dark:bg-neutral-900/50 border-b border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
              <span className="font-medium">
                {searchQuery
                  ? `Found ${sortedStories.length} of ${stories.length} stories`
                  : `Showing ${visibleStories.length} of ${stories.length} stories`}
              </span>

              {/* Sort by Score or Newest controls */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-neutral-400">Sort:</span>
                <button
                  onClick={() => setSortBy('default')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                    sortBy === 'default'
                      ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                      : 'hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  Rank
                </button>
                <button
                  onClick={() => setSortBy('score')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                    sortBy === 'score'
                      ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                      : 'hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  <Flame className="w-3 h-3 text-orange-500" /> Points
                </button>
                <button
                  onClick={() => setSortBy('newest')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                    sortBy === 'newest'
                      ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                      : 'hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  <Clock className="w-3 h-3 text-neutral-400" /> Newest
                </button>
              </div>
            </div>

            <StoryList
              stories={visibleStories}
              isLoading={isLoading}
              isBookmarked={isBookmarked}
              onToggleBookmark={toggleBookmark}
              emptyTitle={searchQuery ? 'No matching stories' : 'No stories found'}
              emptyDescription={
                searchQuery
                  ? `No stories matching "${searchQuery}" in the current feed.`
                  : 'Unable to retrieve stories at this time.'
              }
              onClearSearch={() => setSearchQuery('')}
            />

            {/* Pagination / Load More button */}
            {!isLoading && !searchQuery && visibleStories.length < sortedStories.length && (
              <div className="p-3 text-center border-t border-neutral-100 dark:border-neutral-900 bg-neutral-50/40 dark:bg-neutral-900/30">
                <button
                  onClick={() => setDisplayCount((prev) => Math.min(prev + 15, sortedStories.length))}
                  className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 transition-colors cursor-pointer"
                >
                  Load More Stories ({sortedStories.length - visibleStories.length} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
