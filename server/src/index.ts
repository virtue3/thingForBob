import express, { Request, Response } from 'express';
import cors from 'cors';
import { prisma } from './prisma';
import type { User, CreateUserRequest, ApiError, HealthResponse, Comment, CreateCommentRequest, CommentsResponse } from './types';
import type { Comment as PrismaComment } from '@prisma/client';

const app = express();
const port = process.env.PORT ?? 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple health check
app.get('/api/health', (_req: Request, res: Response<HealthResponse>) => {
  res.json({ status: 'ok' });
});

// GET /api/users
app.get('/api/users', async (_req: Request, res: Response<User[] | ApiError>) => {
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
app.post('/api/users', async (req: Request<{}, User | ApiError, CreateUserRequest>, res: Response<User | ApiError>) => {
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
      orderBy: { date: 'desc' }
    });

    // Convert DateTime to ISO string for JSON response
    const formattedComments: Comment[] = comments.map((comment: PrismaComment) => ({
      ...comment,
      date: comment.date.toISOString()
    }));

    console.log("what is comment date? ",  comments[0].date.toISOString());

    res.json({ comments: formattedComments });
  } catch (err) {
    console.error('Error querying comments', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/comments - Create a new comment
app.post('/api/comments', async (req: Request<{}, Comment | ApiError, CreateCommentRequest>, res: Response<Comment | ApiError>) => {
  const { author, text, videoId, image } = req.body;

  if (!author || !text || !videoId) {
    return res.status(400).json({ error: 'author, text, and videoId are required' });
  }

  try {
    const comment = await prisma.comment.create({
      data: { author, text, videoId, image }
    });

    // Convert DateTime to ISO string for JSON response
    const formattedComment: Comment = {
      ...comment,
      date: comment.date.toISOString()
    };

    res.status(201).json(formattedComment);
  } catch (err) {
    console.error('Error creating comment', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/comments/:id/like - Increment likes for a comment
app.patch('/api/comments/:id/like', async (req: Request, res: Response<Comment | ApiError>) => {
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
    const formattedComment: Comment = {
      ...comment,
      date: comment.date.toISOString()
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
