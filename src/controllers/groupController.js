const groupService = require('../services/groupService');
const { ok, created } = require('../utils/responseHandler');

class GroupController {
  async create(req, res, next) {
    try {
      const group = await groupService.createGroup(req.db, req.user.id, req.body.groupName);
      return created(res, group, 'Group created');
    } catch (err) { return next(err); }
  }

  async join(req, res, next) {
    try {
      const group = await groupService.joinGroup(req.db, req.user.id, req.body.inviteCode);
      return ok(res, group, 'Joined group successfully');
    } catch (err) { return next(err); }
  }

  async addMemberByEmail(req, res, next) {
    try {
      const member = await groupService.addMemberByEmail(req.db, req.params.groupId, req.body.email);
      return created(res, member, 'Roommate added to group');
    } catch (err) { return next(err); }
  }

  async removeMember(req, res, next) {
    try {
      await groupService.removeMember(req.db, req.params.groupId, req.params.userId);
      return ok(res, null, 'Member removed');
    } catch (err) { return next(err); }
  }

  async myGroups(req, res, next) {
    try {
      const groups = await groupService.listMyGroups(req.db, req.user.id);
      return ok(res, groups, 'Groups fetched');
    } catch (err) { return next(err); }
  }

  async details(req, res, next) {
    try {
      const details = await groupService.getGroupDetails(req.db, req.params.groupId);
      return ok(res, details, 'Group details fetched');
    } catch (err) { return next(err); }
  }

  async rename(req, res, next) {
    try {
      const group = await groupService.renameGroup(req.db, req.params.groupId, req.body.groupName);
      return ok(res, group, 'Group renamed');
    } catch (err) { return next(err); }
  }

  async remove(req, res, next) {
    try {
      await groupService.deleteGroup(req.db, req.params.groupId, req.user.id);
      return ok(res, null, 'Group deleted');
    } catch (err) { return next(err); }
  }
}

module.exports = new GroupController();
