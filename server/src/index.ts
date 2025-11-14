import express, { Request, Response } from 'express';
import cors from 'cors';
import { prisma } from './prisma';
import type {
  UserType,
  CommentType,
  CreateUserRequest,
  ApiError,
  HealthResponse,
  CommentResponse,
  CreateCommentRequest,
  CommentsResponse
} from './serverApiTypes';

const app = express();
const port = process.env.PORT ?? 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Simple health check
app.get('/api/health', (_req: Request, res: Response<HealthResponse>) => {
  res.json({ status: 'ok' });
});

// GET /api/users
app.get('/api/users', async (_req: Request, res: Response<UserType[] | ApiError>) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { id: 'asc' }
    });
    res.json(users);
  } catch (err) {
    console.error('Error querying users', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/users
app.post('/api/users', async (req: Request<{}, UserType | ApiError, CreateUserRequest>, res: Response<UserType | ApiError>) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }

  try {
    const user = await prisma.user.create({
      data: { name, email }
    });
    res.status(201).json(user);
  } catch (err) {
    console.error('Error inserting user', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/comments - Get comments for a video
app.get('/api/comments', async (req: Request, res: Response<CommentsResponse | ApiError>) => {
  try {
    const { videoId } = req.query as { videoId?: string };

    const whereClause = videoId ? { videoId } : {};

    const comments = await prisma.comment.findMany({
      where: whereClause,
      orderBy: { date: 'asc' }
    });

    // Convert DateTime to ISO string for JSON response
    const formattedComments: CommentResponse[] = comments.map((comment: CommentType) => ({
      ...comment,
      date: comment.date.toISOString(),
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString()
    }));

    console.log("what is comment date? ", comments[0].date.toISOString());

    res.json({ comments: formattedComments });
  } catch (err) {
    console.error('Error querying comments', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/comments - Create a new comment
app.post('/api/comments', async (req: Request<{}, CommentResponse | ApiError, CreateCommentRequest>, res: Response<CommentResponse | ApiError>) => {
  const { author, text, videoId, image } = req.body;

  if (!author || !text || !videoId) {
    return res.status(400).json({ error: 'author, text, and videoId are required' });
  }


  try {
    const comment = await prisma.comment.create({
      data: { author, text, videoId, image }
    });

    // Convert DateTime to ISO string for JSON response
    const formattedComment: CommentResponse = {
      ...comment,
      date: comment.date.toISOString(),
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString()
    };

    res.status(201).json(formattedComment);
  } catch (err) {
    console.error('Error creating comment', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/comments/:id - Update comment text
app.patch('/api/comments/:id', async (req: Request, res: Response<CommentResponse | ApiError>) => {
  const commentId = parseInt(req.params.id);
  const { text } = req.body;

  if (isNaN(commentId)) {
    return res.status(400).json({ error: 'Invalid comment ID' });
  }

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'text is required' });
  }

  try {
    const comment = await prisma.comment.update({
      where: { id: commentId },
      data: { text }
    });

    // Convert DateTime to ISO string for JSON response
    const formattedComment: CommentResponse = {
      ...comment,
      date: comment.date.toISOString(),
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString()
    };

    res.json(formattedComment);
  } catch (err: any) {
    console.error('Error updating comment text', err);
    if (err.code && err.code === 'P2025') {
      res.status(404).json({ error: 'Comment not found' });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// PATCH /api/comments/:id/like - Increment likes for a comment
app.patch('/api/comments/:id/like', async (req: Request, res: Response<CommentResponse | ApiError>) => {
  const commentId = parseInt(req.params.id);

  if (isNaN(commentId)) {
    return res.status(400).json({ error: 'Invalid comment ID' });
  }

  try {
    const comment = await prisma.comment.update({
      where: { id: commentId },
      data: { likes: { increment: 1 } }
    });

    // Convert DateTime to ISO string for JSON response
    const formattedComment: CommentResponse = {
      ...comment,
      date: comment.date.toISOString(),
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString()
    };

    res.json(formattedComment);
  } catch (err: any) {
    console.error('Error updating comment likes', err);
    if (err.code && err.code === 'P2025') {
      res.status(404).json({ error: 'Comment not found' });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
