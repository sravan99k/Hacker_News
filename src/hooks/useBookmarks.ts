import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookmarkService } from '../services/bookmarkService';
import { HNStory, BookmarkItem } from '../types/story';
import { useToast } from '../context/ToastContext';

export const useBookmarks = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const {
    data: bookmarks = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<BookmarkItem[]>({
    queryKey: ['bookmarks'],
    queryFn: () => bookmarkService.getBookmarks(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const addMutation = useMutation({
    mutationFn: (story: HNStory) => bookmarkService.addBookmark(story),
    onMutate: async (newStory) => {
      await queryClient.cancelQueries({ queryKey: ['bookmarks'] });
      const previousBookmarks = queryClient.getQueryData<BookmarkItem[]>(['bookmarks']) || [];

      const optimisticBookmark: BookmarkItem = {
        id: newStory.id.toString(),
        storyId: newStory.id,
        title: newStory.title,
        url: newStory.url || null,
        by: newStory.by,
        score: newStory.score,
        time: newStory.time,
        descendants: newStory.descendants || 0,
        savedAt: Date.now(),
      };

      queryClient.setQueryData<BookmarkItem[]>(['bookmarks'], [optimisticBookmark, ...previousBookmarks.filter(b => b.storyId !== newStory.id)]);
      showToast('Saved to bookmarks');
      return { previousBookmarks };
    },
    onError: (_err, _newStory, context) => {
      if (context?.previousBookmarks) {
        queryClient.setQueryData(['bookmarks'], context.previousBookmarks);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (storyId: number) => bookmarkService.removeBookmark(storyId),
    onMutate: async (storyId) => {
      await queryClient.cancelQueries({ queryKey: ['bookmarks'] });
      const previousBookmarks = queryClient.getQueryData<BookmarkItem[]>(['bookmarks']) || [];
      queryClient.setQueryData<BookmarkItem[]>(
        ['bookmarks'],
        previousBookmarks.filter((b) => b.storyId !== storyId)
      );
      showToast('Removed from bookmarks');
      return { previousBookmarks };
    },
    onError: (_err, _storyId, context) => {
      if (context?.previousBookmarks) {
        queryClient.setQueryData(['bookmarks'], context.previousBookmarks);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
    },
  });

  const isBookmarked = (storyId: number): boolean => {
    return bookmarks.some((b) => b.storyId === storyId);
  };

  const toggleBookmark = (story: HNStory) => {
    if (isBookmarked(story.id)) {
      removeMutation.mutate(story.id);
    } else {
      addMutation.mutate(story);
    }
  };

  return {
    bookmarks,
    isLoading,
    isError,
    error,
    isBookmarked,
    toggleBookmark,
    addBookmark: addMutation.mutate,
    removeBookmark: removeMutation.mutate,
    isMutating: addMutation.isPending || removeMutation.isPending,
    refetch,
  };
};
