import React from 'react';
import { HNStory } from '../../types/story';
import { StoryCard } from './StoryCard';
import { StorySkeleton } from './StorySkeleton';
import { EmptyState } from '../common/EmptyState';
import { SearchX } from 'lucide-react';

interface StoryListProps {
  stories: HNStory[];
  isLoading: boolean;
  isBookmarked: (id: number) => boolean;
  onToggleBookmark: (story: HNStory) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearSearch?: () => void;
}

export const StoryList: React.FC<StoryListProps> = ({
  stories,
  isLoading,
  isBookmarked,
  onToggleBookmark,
  emptyTitle = 'No stories found',
  emptyDescription = 'No stories matched your current search filters.',
  onClearSearch,
}) => {
  if (isLoading) {
    return (
      <div className="divide-y divide-neutral-100 dark:divide-neutral-900">
        {Array.from({ length: 10 }).map((_, i) => (
          <StorySkeleton key={i} />
        ))}
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className="p-6">
        <EmptyState
          icon={SearchX}
          title={emptyTitle}
          description={emptyDescription}
          actionText={onClearSearch ? 'Clear search' : undefined}
          onAction={onClearSearch}
        />
      </div>
    );
  }

  return (
    <div className="divide-y divide-neutral-100 dark:divide-neutral-900">
      {stories.map((story, index) => (
        <StoryCard
          key={story.id}
          story={story}
          rank={index + 1}
          isBookmarked={isBookmarked(story.id)}
          onToggleBookmark={onToggleBookmark}
        />
      ))}
    </div>
  );
};
