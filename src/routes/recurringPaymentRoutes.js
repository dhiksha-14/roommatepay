const express = require('express');
const Joi = require('joi');
const recurringPaymentController = require('../controllers/recurringPaymentController');
const { requireAuth } = require('../middleware/security/authMiddleware');
const { requireGroupMember } = require('../middleware/security/groupAccess');
const validateRequest = require('../middleware/security/validateRequest');

const router = express.Router();
router.use(requireAuth);

const recurringSchema = Joi.object({
  title: Joi.string().min(1).max(150).required(),
  amount: Joi.number().positive().required(),
  category: Joi.string().valid('rent', 'utilities', 'groceries', 'food', 'travel', 'subscription', 'other').required(),
  paidBy: Joi.string().uuid().required(),
  splitAmong: Joi.array().items(Joi.string().uuid()).min(1).required(),
  frequency: Joi.string().valid('weekly', 'monthly', 'yearly').required(),
  nextDueDate: Joi.date().required(),
  active: Joi.boolean().default(true),
});

router.get('/group/:groupId', requireGroupMember, recurringPaymentController.list);
router.post('/group/:groupId', requireGroupMember, validateRequest(recurringSchema), recurringPaymentController.create);
router.post('/group/:groupId/generate-due', requireGroupMember, recurringPaymentController.generateDue);
router.put('/:id', recurringPaymentController.update);
router.delete('/:id', recurringPaymentController.remove);

module.exports = router;
