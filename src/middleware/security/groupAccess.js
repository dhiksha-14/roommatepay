const groupRepository = require('../../repositories/groupRepository');

/**
 * requireGroupMember - defense-in-depth check on top of Postgres RLS.
 * Confirms the authenticated user belongs to :groupId (or ?groupId=)
 * before the request reaches the controller/service layer, so we fail
 * fast with a clear 403 instead of relying solely on the DB policies.
 */
async function requireGroupMember(req, res, next) {
  try {
    const groupId = req.params.groupId || req.body.groupId || req.query.groupId;
    if (!groupId) {
      return res.status(400).json({ success: false, message: 'groupId is required' });
    }

    const isMember = await groupRepository.isMember(req.db, groupId, req.user.id);
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'You are not a member of this group' });
    }

    req.groupId = groupId;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireGroupMember };
