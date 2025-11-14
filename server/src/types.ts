// Shared types for API communication between frontend and backend

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
}

export interface ApiError {
  error: string;
}

export interface HealthResponse {
  status: string;
}

// Comment types for API responses (date as ISO string)
export interface Comment {
  id: number;
  author: string;
  text: string;
  date: string; // ISO string format for JSON API responses
  likes: number;
  image: string | null;
  videoId: string;
}

// Note: Prisma Comment model has date as DateTime object
// We convert it to ISO string in API endpoints

export interface CreateCommentRequest {
  author: string;
  text: string;
  videoId: string;
  image?: string;
}

export interface CommentsResponse {
  comments: Comment[];
}
