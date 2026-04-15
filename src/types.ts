export type ContentType = 'Reel' | 'Shorts' | 'Carousel' | 'Blog' | 'Video' | 'Post';

export interface SocialMediaPost {
  id: string;
  monthKey: string; // YYYY-MM-01 format
  postDate: string; // ISO date string
  postTime: string; // HH:mm format
  contentType: ContentType;
  contentName: string;
  driveLink: string;
  thumbnailUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  linkedInUrl: string;
  tiktokUrl: string;
  xUrl: string;
  fbViews: number;
  fbReach: number;
  ytViews: number;
  tiktokViews: number;
}

export interface MonthlySummary {
  totalPosts: number;
  fbViews: number;
  fbReach: number;
  ytViews: number;
  tiktokViews: number;
}
