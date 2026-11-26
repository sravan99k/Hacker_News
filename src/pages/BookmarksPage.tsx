import React, { useMemo, useState } from 'react';
import { useBookmarks } from '../hooks/useBookmarks';
import { Header } from '../components/layout/Header';
import { StoryList } from '../components/news/StoryList';
import { EmptyState } from '../components/common/EmptyState';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { HNStory } from '../types/story';

export const BookmarksPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { bookmarks, isLoading, removeBookmark, toggleBookmark, isBookmarked } = useBookmarks();

  // Convert bookmarks to HNStory interface for reusability with StoryCard
  const stories: HNStory[] = useMemo(() => {
    return bookmarks.map((b) => ({
      id: b.storyId,
      title: b.title,
      url: b.url || undefined,
      by: b.by,
      score: b.score,
      time: b.time,
      descendants: b.descendants,
    }));
  }, [bookmarks]);

  // Filter bookmarks locally by search
  const filteredStories = useMemo(() => {
    if (!searchQuery.trim()) return stories;
    const q = searchQuery.toLowerCase().trim();
    return stories.filter((s) => s.title.toLowerCase().includes(q));
  }, [stories, searchQuery]);

  return (
    <div className="min-h-full flex flex-col">
      <Header
        title="Saved Bookmarks"
        subtitle="Articles and discussions saved for reading later."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery('')}
        showFilters={false}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6">
        {bookmarks.length === 0 && !isLoading ? (
          <div className="bg-white dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 rounded-xl p-8">
            <EmptyState
              icon={Bookmark}
              title="No bookmarks yet"
              description="Click the bookmark icon on any story in the news feed to save it here for later reading."
            />
          </div>
        ) : (
          <div className="bg-white dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 rounded-xl shadow-xs overflow-hidden">
            <div className="px-4 py-2.5 bg-neutral-50/70 dark:bg-neutral-900/50 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500">
              <span className="font-medium flex items-center gap-1.5">
                <BookmarkCheck className="w-3.5 h-3.5 text-orange-500" />
                {searchQuery
                  ? `Showing ${filteredStories.length} of ${bookmarks.length} saved stories`
                  : `${bookmarks.length} saved stories`}
              </span>

            </div>

            <StoryList
              stories={filteredStories}
              isLoading={isLoading}
              isBookmarked={isBookmarked}
              onToggleBookmark={toggleBookmark}
              emptyTitle={searchQuery ? 'No bookmarks match your search' : 'No saved bookmarks'}
              emptyDescription={
                searchQuery
                  ? `No saved stories match "${searchQuery}".`
                  : 'Bookmark stories from your feed to view them here.'
              }
              onClearSearch={() => setSearchQuery('')}
            />
          </div>
        )}
      </main>
    </div>
  );
};
