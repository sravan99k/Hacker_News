import { HNStory, StoryCategory } from '../types/story';

const BASE_URL = 'https://hacker-news.firebaseio.com/v0';

export const fetchStoryIds = async (category: StoryCategory = 'top'): Promise<number[]> => {
  const endpoint = `${BASE_URL}/${category}stories.json`;
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${category} story IDs: ${response.statusText}`);
  }
  const ids: number[] = await response.json();
  return ids ? ids.slice(0, 30) : [];
};

export const fetchStoryItem = async (id: number): Promise<HNStory | null> => {
  try {
    const response = await fetch(`${BASE_URL}/item/${id}.json`);
    if (!response.ok) {
      throw new Error(`Failed to fetch story ${id}`);
    }
    const story: HNStory = await response.json();
    return story;
  } catch (error) {
    console.error(`Error fetching story ${id}:`, error);
    return null;
  }
};

export const fetchTop30Stories = async (category: StoryCategory = 'top'): Promise<HNStory[]> => {
  const ids = await fetchStoryIds(category);
  // Fetch details concurrently with Promise.all
  const storyPromises = ids.map((id) => fetchStoryItem(id));
  const results = await Promise.all(storyPromises);
  // Filter out any null or deleted/dead items
  return results.filter((item): item is HNStory => item !== null && !item.deleted && !item.dead);
};
