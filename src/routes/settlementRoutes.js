const express = require('express');
const Joi = require('joi');
const settlementController = require('../controllers/settlementController');
const { requireAuth } = require('../middleware/security/authMiddleware');
const { requireGroupMember } = require('../middleware/security/groupAccess');
const validateRequest = require('../middleware/security/validateRequest');

const router = express.Router();
router.use(requireAuth);

const settlementSchema = Joi.object({
  fromUser: Joi.string().uuid().required(),
  toUser: Joi.string().uuid().required(),
  amount: Joi.number().positive().required(),
  date: Joi.date().default(() => new Date()),
});

router.get('/group/:groupId', requireGroupMember, settlementController.list);
router.post('/group/:groupId', requireGroupMember, validateRequest(settlementSchema), settlementController.record);
router.patch('/:id/settle', settlementController.markSettled);

module.exports = router;
