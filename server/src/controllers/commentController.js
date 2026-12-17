import Comment from '../models/Comment.js';

// populate() swaps the author's id for these details from the User collection
const AUTHOR_FIELDS = 'name role';

// GET /api/tickets/:id/comments
export async function getComments(req, res) {
  const comments = await Comment.find({ ticket: req.ticket._id })
    .sort({ createdAt: 1 })
    .populate('author', AUTHOR_FIELDS);
  res.json({ comments });
}

// POST /api/tickets/:id/comments
export async function addComment(req, res) {
  const comment = await Comment.create({
    ticket: req.ticket._id,
    author: req.user._id,
    message: req.body.message,
  });
  await comment.populate('author', AUTHOR_FIELDS);
  res.status(201).json({ comment });
}
