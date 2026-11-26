import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] p-4 text-center">
      <div className="p-4 bg-neutral-100 dark:bg-neutral-900 rounded-full text-neutral-500 mb-4">
        <HelpCircle className="w-8 h-8" />
      </div>
      <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
        Page Not Found
      </h1>
      <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6 max-w-sm">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="px-4 py-2 text-xs font-semibold rounded-lg bg-orange-600 hover:bg-orange-700 text-white transition-colors"
      >
        Back to News Feed
      </Link>
    </div>
  );
};
