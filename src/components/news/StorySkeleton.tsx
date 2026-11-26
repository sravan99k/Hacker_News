import React from 'react';

export const StorySkeleton: React.FC = () => {
  return (
    <div className="p-4 border-b border-neutral-100 dark:border-neutral-800/80 animate-pulse">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-3/4" />
          <div className="flex items-center gap-2">
            <div className="h-3 bg-neutral-100 dark:bg-neutral-800/60 rounded w-16" />
            <div className="h-3 bg-neutral-100 dark:bg-neutral-800/60 rounded w-12" />
            <div className="h-3 bg-neutral-100 dark:bg-neutral-800/60 rounded w-20" />
          </div>
        </div>
        <div className="w-7 h-7 bg-neutral-100 dark:bg-neutral-800 rounded-md" />
      </div>
    </div>
  );
};
