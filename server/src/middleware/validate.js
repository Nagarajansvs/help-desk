import { body, query, validationResult } from 'express-validator';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../models/Ticket.js';

// "bail" stops checking a field after its first error
const emailRule = body('email')
  .isString().withMessage('Email is required').bail()
  .trim()
  .toLowerCase()
  .isEmail().withMessage('Enter a valid email');

export const registerRules = [
  textRule('name', 'Name', 80),
  emailRule,
  body('password')
    .isString().withMessage('Password is required').bail()
    .isLength({ min: 8 }).withMessage('Password must have at least 8 characters').bail()
    // bcrypt only uses the first 72 bytes of a password
    .isByteLength({ max: 72 }).withMessage('Password is too long'),
];

export const loginRules = [
  emailRule,
  body('password')
    .isString().withMessage('Password is required').bail()
    .notEmpty().withMessage('Password is required'),
];

// Checks a required text field with a maximum length
function textRule(field, label, max) {
  return body(field)
    .isString().withMessage(`${label} is required`).bail()
    .trim()
    .notEmpty().withMessage(`${label} is required`).bail()
    .custom((value) => value.length <= max)
    .withMessage(`${label} can have at most ${max} characters`);
}

export const ticketRules = [
  textRule('title', 'Title', 120),
  textRule('description', 'Description', 2000),
];

// For the ticket list. Empty values are fine and mean "no filter".
// A wrong page or limit is not an error: getPagination.js corrects it.
export const listTicketRules = [
  query('search')
    .optional({ values: 'falsy' })
    .isString().withMessage('Search must be text').bail()
    .custom((value) => value.length <= 100)
    .withMessage('Search can have at most 100 characters'),
  query('status')
    .optional({ values: 'falsy' })
    .custom((value) => TICKET_STATUSES.includes(value))
    .withMessage(`Status must be one of: ${TICKET_STATUSES.join(', ')}`),
];

// Checks a field that may be left out, but must be one of the allowed values if sent
function choiceRule(field, label, values) {
  return body(field)
    .optional()
    .custom((value) => values.includes(value))
    .withMessage(`${label} must be one of: ${values.join(', ')}`);
}

export const updateTicketRules = [
  choiceRule('status', 'Status', TICKET_STATUSES),
  choiceRule('priority', 'Priority', TICKET_PRIORITIES),
  body()
    .custom((value) => value?.status !== undefined || value?.priority !== undefined)
    .withMessage('Send a status or a priority'),
];

export const commentRules = [textRule('message', 'Comment', 1000)];

// Runs after the rules: sends a 400 if any rule failed
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result
    .array({ onlyFirstError: true })
    .map((error) => ({ field: error.path, message: error.msg }));
  res.status(400).json({ message: 'Please check the form', errors });
}
