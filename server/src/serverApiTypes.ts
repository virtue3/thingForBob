import { User, Comment } from '@prisma/client';

// Re-export Prisma generated types
export type { User as UserType, Comment as CommentType } from '@prisma/client';

// API Request/Response types
export interface CreateUserRequest extends User { }

export interface ApiError {
  error: string;
}

export interface HealthResponse {
  status: string;
}

// Comment API types
// Note: For API responses, we convert Prisma's Date objects to ISO strings
export interface CommentResponse extends Omit<Comment, 'date' | 'createdAt' | 'updatedAt'> {
  date: string; // ISO string format for JSON API responses=
  createdAt: string,
  updatedAt: string
}

export type CreateCommentRequest = Pick<Comment, 'author' | 'text' | 'videoId' | 'image'>;


export interface CommentsResponse {
  comments: CommentResponse[];
}

// User API response (if different from database model)
export interface UserResponse {
  id: number;
  name: string;
  email: string;
  isAdmin: boolean;
}
