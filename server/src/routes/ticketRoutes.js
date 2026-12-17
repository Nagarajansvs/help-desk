import { Router } from 'express';
import { createTicket, getTicket, getTickets } from '../controllers/ticketController.js';
import { addComment, getComments } from '../controllers/commentController.js';
import { protect, userOnly } from '../middleware/auth.js';
import { loadTicket } from '../middleware/loadTicket.js';
import { commentRules, ticketRules, validate } from '../middleware/validate.js';

const router = Router();

router.use(protect); // every ticket route needs a login

router.get('/', getTickets);
router.post('/', userOnly, ticketRules, validate, createTicket);
router.get('/:id', loadTicket, getTicket);
router.get('/:id/comments', loadTicket, getComments);
router.post('/:id/comments', loadTicket, commentRules, validate, addComment);

export default router;
