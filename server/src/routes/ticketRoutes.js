import { Router } from 'express';
import {
  createTicket,
  getTicket,
  getTickets,
  updateTicket,
} from '../controllers/ticketController.js';
import { addComment, getComments } from '../controllers/commentController.js';
import { adminOnly, protect, userOnly } from '../middleware/auth.js';
import { loadTicket } from '../middleware/loadTicket.js';
import {
  commentRules,
  listTicketRules,
  ticketRules,
  updateTicketRules,
  validate,
} from '../middleware/validate.js';

const router = Router();

router.use(protect); // every ticket route needs a login

router.get('/', listTicketRules, validate, getTickets);
router.post('/', userOnly, ticketRules, validate, createTicket);
router.get('/:id', loadTicket, getTicket);
// adminOnly runs first, so a normal user is stopped before anything else happens
router.patch('/:id', adminOnly, loadTicket, updateTicketRules, validate, updateTicket);
router.get('/:id/comments', loadTicket, getComments);
router.post('/:id/comments', loadTicket, commentRules, validate, addComment);

export default router;
