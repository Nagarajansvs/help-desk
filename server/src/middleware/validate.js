import { body, validationResult } from 'express-validator';

// "bail" stops checking a field after its first error
const emailRule = body('email')
  .isString().withMessage('Email is required').bail()
  .trim()
  .toLowerCase()
  .isEmail().withMessage('Enter a valid email');

export const registerRules = [
  body('name')
    .isString().withMessage('Name is required').bail()
    .trim()
    .notEmpty().withMessage('Name is required').bail()
    .isLength({ max: 80 }).withMessage('Name can have at most 80 characters'),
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

// Runs after the rules: sends a 400 if any rule failed
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result
    .array({ onlyFirstError: true })
    .map((error) => ({ field: error.path, message: error.msg }));
  res.status(400).json({ message: 'Please check the form', errors });
}
