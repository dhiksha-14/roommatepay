const express = require('express');
const Joi = require('joi');
const expenseController = require('../controllers/expenseController');
const { requireAuth } = require('../middleware/security/authMiddleware');
const { requireGroupMember } = require('../middleware/security/groupAccess');
const validateRequest = require('../middleware/security/validateRequest');

const router = express.Router();
router.use(requireAuth);

const expenseSchema = Joi.object({
  title: Joi.string().min(1).max(150).required(),
  amount: Joi.number().positive().required(),
  category: Joi.string().valid('rent', 'utilities', 'groceries', 'food', 'travel', 'subscription', 'other').required(),
  paidBy: Joi.string().uuid().required(),
  splitType: Joi.string().valid('equal', 'custom').required(),
  splitAmong: Joi.array().items(Joi.string().uuid()).min(1).required(),
  customSplit: Joi.object().pattern(Joi.string(), Joi.number().positive()).default({}),
  date: Joi.date().required(),
  notes: Joi.string().allow('').max(500),
  isRecurring: Joi.boolean().default(false),
  recurringPaymentId: Joi.string().uuid().allow(null),
});

router.get('/group/:groupId', requireGroupMember, expenseController.list);
router.post('/group/:groupId', requireGroupMember, validateRequest(expenseSchema), expenseController.add);
router.get('/:id', expenseController.getOne);
router.put('/:id', expenseController.update);
router.delete('/:id', expenseController.remove);

module.exports = router;
