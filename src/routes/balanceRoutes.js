const express = require('express');
const balanceController = require('../controllers/balanceController');
const { requireAuth } = require('../middleware/security/authMiddleware');
const { requireGroupMember } = require('../middleware/security/groupAccess');

const router = express.Router();
router.use(requireAuth);

router.get('/group/:groupId', requireGroupMember, balanceController.groupBalances);
router.get('/group/:groupId/me', requireGroupMember, balanceController.mySummary);

module.exports = router;
