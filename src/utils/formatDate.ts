export function formatRelativeTime(timestampInSeconds: number): string {
  if (!timestampInSeconds) return '';
  const now = Math.floor(Date.now() / 1000);
  const diffInSeconds = Math.max(0, now - timestampInSeconds);

  if (diffInSeconds < 60) {
    return 'just now';
  }

  const minutes = Math.floor(diffInSeconds / 60);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 30) {
    return `${days}d ago`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return `${months}mo ago`;
  }

  const years = Math.floor(months / 12);
  return `${years}y ago`;
}

export function extractHostname(url?: string | null): string {
  if (!url) return 'news.ycombinator.com';
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'external';
  }
}

/**
 * Simple reading time estimate based on typical article length assumption
 */
export function estimateReadingTime(title: string): string {
  // Rough estimate based on title length or standard 3-5 min average for tech articles
  const wordCount = title.split(/\s+/).length;
  const estimated = Math.min(10, Math.max(2, Math.round(wordCount * 0.4)));
  return `~${estimated} min read`;
}
