import React from 'react';
import { Bookmark, ExternalLink, MessageSquare, ArrowUp, Clock, Globe } from 'lucide-react';
import { HNStory } from '../../types/story';
import { formatRelativeTime, extractHostname, estimateReadingTime } from '../../utils/formatDate';

interface StoryCardProps {
  story: HNStory;
  isBookmarked: boolean;
  onToggleBookmark: (story: HNStory) => void;
  rank?: number;
}

export const StoryCard: React.FC<StoryCardProps> = ({
  story,
  isBookmarked,
  onToggleBookmark,
  rank,
}) => {
  const hnDiscussionUrl = `https://news.ycombinator.com/item?id=${story.id}`;
  // When an article URL is unavailable, display fallback directing to HN discussion
  const hasExternalUrl = Boolean(story.url);
  const targetUrl = story.url || hnDiscussionUrl;
  const domain = extractHostname(story.url);
  const readingTime = estimateReadingTime(story.title);

  return (
    <article className="group py-3.5 px-4 hover:bg-neutral-50/80 dark:hover:bg-neutral-900/40 border-b border-neutral-100 dark:border-neutral-800/80 transition-colors">
      <div className="flex items-start gap-3.5">
        {/* Story Rank / Number */}
        {typeof rank === 'number' && (
          <span className="w-6 text-right font-mono text-xs text-neutral-400 select-none pt-0.5 font-medium">
            {rank}.
          </span>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Title Row */}
          <div className="flex items-start gap-2">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-neutral-900 dark:text-neutral-100 hover:text-orange-600 dark:hover:text-orange-400 leading-snug tracking-tight transition-colors"
            >
              {story.title}
            </a>

            {hasExternalUrl ? (
              <a
                href={story.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open external article (${domain})`}
                className="inline-flex items-center text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors mt-0.5 shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span
                title="Internal discussion - no external URL available"
                className="inline-flex items-center text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500 shrink-0 mt-0.5"
              >
                HN Post
              </span>
            )}
          </div>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-neutral-500 dark:text-neutral-400 font-normal">
            {/* Score */}
            <span className="inline-flex items-center gap-1 font-medium text-neutral-700 dark:text-neutral-300">
              <ArrowUp className="w-3.5 h-3.5 text-orange-500" />
              {story.score || 0} pts
            </span>

            {/* Author */}
            <span>
              by <span className="text-neutral-700 dark:text-neutral-300 font-medium">@{story.by}</span>
            </span>

            {/* Publication Relative Time */}
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-neutral-400" />
              {formatRelativeTime(story.time)}
            </span>

            {/* Domain tag */}
            <span className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-mono">
              <Globe className="w-2.5 h-2.5" />
              {!hasExternalUrl ? 'news.ycombinator.com' : domain}
            </span>

            {/* Estimated reading time */}
            <span className="hidden sm:inline-block text-[11px] text-neutral-400">
              {readingTime}
            </span>

            {/* Comments & Discussion Link */}
            <a
              href={hnDiscussionUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="View comments on Hacker News"
              className="inline-flex items-center gap-1 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors ml-auto sm:ml-0 text-orange-600 dark:text-orange-400 font-medium hover:underline"
            >
              <MessageSquare className="w-3 h-3" />
              <span>{story.descendants ?? (story.kids ? story.kids.length : 0)} comments</span>
            </a>
          </div>
        </div>

        {/* Action Button: Bookmark */}
        <div className="shrink-0 flex items-center pt-0.5">
          <button
            onClick={() => onToggleBookmark(story)}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark story'}
            title={isBookmarked ? 'Remove bookmark' : 'Save story'}
            className={`p-1.5 rounded-md border transition-all cursor-pointer ${
              isBookmarked
                ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
};
