export interface HNStory {
  id: number;
  deleted?: boolean;
  type?: string;
  by: string;
  time: number;
  text?: string;
  dead?: boolean;
  parent?: number;
  poll?: number;
  kids?: number[];
  url?: string;
  score: number;
  title: string;
  parts?: number[];
  descendants?: number;
}

export type StoryCategory = 'top' | 'new' | 'best';

export interface BookmarkDocument {
  storyId: number;
  title: string;
  url: string | null;
  by: string;
  score: number;
  time: number;
  descendants: number;
  savedAt: number; // Unix timestamp or Firebase Timestamp converted
}

export interface BookmarkItem {
  id: string; // storyId as string
  storyId: number;
  title: string;
  url: string | null;
  by: string;
  score: number;
  time: number;
  descendants: number;
  savedAt: number;
}
