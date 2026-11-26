import React from 'react';
import { RefreshCw } from 'lucide-react';
import { StoryCategory } from '../../types/story';
import { SearchBar } from '../common/SearchBar';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  category?: StoryCategory;
  onCategoryChange?: (cat: StoryCategory) => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onClearSearch?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  showFilters?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Hacker News',
  subtitle = "Discover what's happening in technology.",
  category = 'top',
  onCategoryChange,
  searchQuery = '',
  onSearchChange,
  onClearSearch,
  onRefresh,
  isRefreshing = false,
  showFilters = true,
}) => {
  const categories: { id: StoryCategory; label: string }[] = [
    { id: 'top', label: 'Top Stories' },
    { id: 'new', label: 'New Stories' },
    { id: 'best', label: 'Best Stories' },
  ];

  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-md sticky top-0 z-10 px-6 py-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Title & Subtitle */}
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            {title}
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {subtitle}
          </p>
        </div>

        {/* Search bar & Refresh */}
        <div className="flex items-center gap-2">
          {onSearchChange && (
            <SearchBar
              value={searchQuery}
              onChange={onSearchChange}
              onClear={onClearSearch || (() => onSearchChange(''))}
            />
          )}

          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Refresh stories"
              aria-label="Refresh stories"
              className="p-2 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-orange-500' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Selector */}
      {showFilters && onCategoryChange && (
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-900">
          <span className="text-xs font-medium text-neutral-400 mr-2">Filter:</span>
          <div className="flex items-center bg-neutral-100 dark:bg-neutral-900 p-0.5 rounded-lg">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => onCategoryChange(c.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                  category === c.id
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50 shadow-xs'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
