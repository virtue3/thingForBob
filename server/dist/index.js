"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const prisma_1 = require("./prisma");
const app = (0, express_1.default)();
const port = process.env.PORT ?? 5000;
// Middleware
// app.use(cors());
app.use(express_1.default.json());
// Simple health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
});
// GET /api/users
app.get('/api/users', async (_req, res) => {
    try {
        const users = await prisma_1.prisma.user.findMany({
            orderBy: { id: 'asc' }
        });
        res.json(users);
    }
    catch (err) {
        console.error('Error querying users', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// POST /api/users
app.post('/api/users', async (req, res) => {
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).json({ error: 'name and email are required' });
    }
    try {
        const user = await prisma_1.prisma.user.create({
            data: { name, email }
        });
        res.status(201).json(user);
    }
    catch (err) {
        console.error('Error inserting user', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// GET /api/comments - Get comments for a video
app.get('/api/comments', async (req, res) => {
    try {
        const { videoId } = req.query;
        const whereClause = videoId ? { videoId } : {};
        const comments = await prisma_1.prisma.comment.findMany({
            where: whereClause,
            orderBy: { date: 'desc' }
        });
        // Convert DateTime to ISO string for JSON response
        const formattedComments = comments.map((comment) => ({
            ...comment,
            date: comment.date.toISOString(),
            createdAt: comment.createdAt.toISOString(),
            updatedAt: comment.updatedAt.toISOString()
        }));
        console.log("what is comment date? ", comments[0].date.toISOString());
        res.json({ comments: formattedComments });
    }
    catch (err) {
        console.error('Error querying comments', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// POST /api/comments - Create a new comment
app.post('/api/comments', async (req, res) => {
    const { author, text, videoId, image } = req.body;
    if (!author || !text || !videoId) {
        return res.status(400).json({ error: 'author, text, and videoId are required' });
    }
    try {
        const comment = await prisma_1.prisma.comment.create({
            data: { author, text, videoId, image }
        });
        // Convert DateTime to ISO string for JSON response
        const formattedComment = {
            ...comment,
            date: comment.date.toISOString(),
            createdAt: comment.createdAt.toISOString(),
            updatedAt: comment.updatedAt.toISOString()
        };
        res.status(201).json(formattedComment);
    }
    catch (err) {
        console.error('Error creating comment', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// PATCH /api/comments/:id/like - Increment likes for a comment
app.patch('/api/comments/:id/like', async (req, res) => {
    const commentId = parseInt(req.params.id);
    if (isNaN(commentId)) {
        return res.status(400).json({ error: 'Invalid comment ID' });
    }
    try {
        const comment = await prisma_1.prisma.comment.update({
            where: { id: commentId },
            data: { likes: { increment: 1 } }
        });
        // Convert DateTime to ISO string for JSON response
        const formattedComment = {
            ...comment,
            date: comment.date.toISOString(),
            createdAt: comment.createdAt.toISOString(),
            updatedAt: comment.updatedAt.toISOString()
        };
        res.json(formattedComment);
    }
    catch (err) {
        console.error('Error updating comment likes', err);
        if (err.code && err.code === 'P2025') {
            res.status(404).json({ error: 'Comment not found' });
        }
        else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});
app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
});
