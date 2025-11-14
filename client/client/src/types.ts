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

// Comment types
export interface Comment {
  id: number;
  author: string;
  text: string;
  date: string; // ISO string format for JSON
  likes: number;
  image?: string;
  videoId: string;
}

export interface CreateCommentRequest {
  author: string;
  text: string;
  videoId: string;
  image?: string;
}

export interface CommentsResponse {
  comments: Comment[];
}
