// Content types
export interface Genre {
  id: number;
  name: string;
  slug: string;
}

export interface Movie {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  year: number;
  director: string;
  cast: string[];
  genres: Genre[];
  platforms: string[];
  duration: number;
  price: number;
  isPremium: boolean;
  posterUrl: string;
  backdropUrl?: string | null;
  trailerUrl?: string | null;
  blurDataUrl?: string | null;
  averageRating: number;
  reviewCount: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: string;
}

export interface Series {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  startYear: number;
  endYear?: number | null;
  creator: string;
  cast: string[];
  genres: Genre[];
  platforms: string[];
  isPremium: boolean;
  price: number;
  posterUrl: string;
  backdropUrl?: string | null;
  trailerUrl?: string | null;
  blurDataUrl?: string | null;
  averageRating: number;
  reviewCount: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  seasons?: Season[];
  createdAt: string;
}

export interface Season {
  id: number;
  number: number;
  title?: string | null;
  year?: number | null;
  episodes: Episode[];
}

export interface Episode {
  id: number;
  number: number;
  title: string;
  description?: string | null;
  duration: number;
  thumbnailUrl?: string | null;
  videoUrl?: string | null;
}

// Review types
export interface Review {
  id: number;
  rating: number;
  title?: string | null;
  text: string;
  spoiler: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  userId: number;
  movieId?: number | null;
  seriesId?: number | null;
  user: { id: number; name: string; avatarUrl?: string | null };
  _count?: { likes: number; comments: number };
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: number;
  text: string;
  userId: number;
  reviewId: number;
  parentId?: number | null;
  user: { id: number; name: string; avatarUrl?: string | null };
  children?: Comment[];
  createdAt: string;
}

// Watchlist
export interface WatchlistItem {
  id: number;
  userId: number;
  movieId?: number | null;
  seriesId?: number | null;
  movie?: Pick<Movie, "id" | "title" | "slug" | "posterUrl" | "averageRating"> | null;
  series?: Pick<Series, "id" | "title" | "slug" | "posterUrl" | "averageRating"> | null;
  addedAt: string;
}

// Viewing history
export interface ViewingHistoryItem {
  id: number;
  userId: number;
  movieId?: number | null;
  episodeId?: number | null;
  movie?: Pick<Movie, "id" | "title" | "slug" | "posterUrl" | "duration"> | null;
  episode?: Pick<Episode, "id" | "title" | "number" | "duration"> & {
    season: { number: number; seriesId: number };
  } | null;
  progress: number;
  completed: boolean;
  lastWatched: string;
}

// Payment types
export interface Subscription {
  id: number;
  status: string;
  plan: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export interface Purchase {
  id: number;
  movieId?: number | null;
  seriesId?: number | null;
  movie?: Pick<Movie, "id" | "title" | "posterUrl"> | null;
  series?: Pick<Series, "id" | "title" | "posterUrl"> | null;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}

// API response types
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    nextCursor: string | null;
    hasMore: boolean;
    total: number;
  };
}

export interface ApiResponse<T> {
  data: T;
}

// Admin types
export interface AdminStats {
  users: number;
  pendingReviews: number;
  openReports: number;
  movies: number;
  series: number;
}
