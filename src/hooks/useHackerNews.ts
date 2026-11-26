import { useQuery } from '@tanstack/react-query';
import { fetchTop30Stories } from '../services/hackerNewsService';
import { StoryCategory } from '../types/story';

export const useHackerNews = (category: StoryCategory = 'top') => {
  return useQuery({
    queryKey: ['hn-stories', category],
    queryFn: () => fetchTop30Stories(category),
    staleTime: 1000 * 60 * 3, // 3 minutes cache
    refetchOnWindowFocus: false,
  });
};
