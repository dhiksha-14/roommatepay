const express = require('express');
const authRoutes = require('./authRoutes');
const groupRoutes = require('./groupRoutes');
const expenseRoutes = require('./expenseRoutes');
const recurringPaymentRoutes = require('./recurringPaymentRoutes');
const balanceRoutes = require('./balanceRoutes');
const settlementRoutes = require('./settlementRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/groups', groupRoutes);
router.use('/expenses', expenseRoutes);
router.use('/recurring-payments', recurringPaymentRoutes);
router.use('/balances', balanceRoutes);
router.use('/settlements', settlementRoutes);

router.get('/health', (req, res) => res.json({ success: true, message: 'RoomMatePay API is running' }));

module.exports = router;
