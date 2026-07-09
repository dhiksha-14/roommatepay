const express = require('express');
const Joi = require('joi');
const groupController = require('../controllers/groupController');
const { requireAuth } = require('../middleware/security/authMiddleware');
const { requireGroupMember } = require('../middleware/security/groupAccess');
const validateRequest = require('../middleware/security/validateRequest');

const router = express.Router();
router.use(requireAuth);

const createGroupSchema = Joi.object({ groupName: Joi.string().min(2).max(100).required() });
const joinGroupSchema = Joi.object({ inviteCode: Joi.string().min(4).max(20).required() });
const addMemberSchema = Joi.object({ email: Joi.string().email().required() });

const updateGroupSchema = Joi.object({ groupName: Joi.string().min(2).max(100).required() });

router.get('/', groupController.myGroups);
router.post('/', validateRequest(createGroupSchema), groupController.create);
router.post('/join', validateRequest(joinGroupSchema), groupController.join);
router.get('/:groupId', requireGroupMember, groupController.details);
router.patch('/:groupId', requireGroupMember, validateRequest(updateGroupSchema), groupController.rename);
router.delete('/:groupId', requireGroupMember, groupController.remove);
router.post('/:groupId/members', requireGroupMember, validateRequest(addMemberSchema), groupController.addMemberByEmail);
router.delete('/:groupId/members/:userId', requireGroupMember, groupController.removeMember);

module.exports = router;
