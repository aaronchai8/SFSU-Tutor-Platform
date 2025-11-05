const { body } = require('express-validator');

const validateRegistration = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').isEmail().normalizeEmail().custom(v => {
    if (!v.endsWith('@sfsu.edu')) throw new Error('Only @sfsu.edu email addresses are allowed');
    return true;
  }),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().custom(v => {
    if (!v.endsWith('@sfsu.edu')) throw new Error('Only @sfsu.edu email addresses are allowed');
    return true;
  }),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { validateRegistration, validateLogin };
