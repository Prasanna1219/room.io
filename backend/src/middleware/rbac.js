/**
 * rbac.js — Role-Based Access Control middleware
 * 
 * Provides middleware functions that check the user's role
 * and permissions within a specific room. All checks query
 * the UserRoom junction table.
 * 
 * NOTE: All permission checks happen server-side. Never trust the frontend.
 */

const { UserRoom } = require('../models');

/**
 * Require Super Admin access
 * Checks the is_super_admin flag on the User model.
 */
const requireSuperAdmin = (req, res, next) => {
  if (!req.user || !req.user.is_super_admin) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super Admin privileges required.',
    });
  }
  next();
};

/**
 * Require the user to be an active member of the room.
 * The room ID comes from req.params.id or req.params.roomId.
 * Attaches the UserRoom record to req.userRoom for downstream use.
 */
const requireRoomMember = async (req, res, next) => {
  try {
    const roomId = req.params.id || req.params.roomId;

    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: 'Room ID is required.',
      });
    }

    // Super admins bypass room membership check
    if (req.user.is_super_admin) {
      req.userRoom = { role: 'admin', can_add_spends: true, can_create_category: true, can_view_all_spends: true };
      return next();
    }

    const userRoom = await UserRoom.findOne({
      where: {
        user_id: req.user.id,
        room_id: roomId,
        status: 'active',
      },
    });

    if (!userRoom) {
      return res.status(403).json({
        success: false,
        message: 'You are not an active member of this room.',
      });
    }

    // Attach the membership record for downstream permission checks
    req.userRoom = userRoom;
    next();
  } catch (error) {
    console.error('RBAC Error (requireRoomMember):', error);
    return res.status(500).json({
      success: false,
      message: 'Authorization check failed.',
    });
  }
};

/**
 * Require Admin role within the room.
 * Must be used AFTER requireRoomMember middleware.
 */
const requireAdmin = (req, res, next) => {
  if (!req.userRoom) {
    return res.status(403).json({
      success: false,
      message: 'Room membership not verified.',
    });
  }

  if (req.userRoom.role !== 'admin' && !req.user.is_super_admin) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required for this room.',
    });
  }

  next();
};

/**
 * Require a specific permission.
 * Must be used AFTER requireRoomMember middleware.
 * Admins always have all permissions.
 * 
 * @param {string} permission - One of: can_add_spends, can_create_category, can_view_all_spends
 * @returns {Function} Express middleware
 */
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.userRoom) {
      return res.status(403).json({
        success: false,
        message: 'Room membership not verified.',
      });
    }

    // Admins and super admins always have all permissions
    if (req.userRoom.role === 'admin' || req.user.is_super_admin) {
      return next();
    }

    // Check the specific permission for roommates
    if (!req.userRoom[permission]) {
      const permissionNames = {
        can_add_spends: 'add expenses',
        can_create_category: 'create categories',
        can_view_all_spends: 'view all expenses',
      };

      return res.status(403).json({
        success: false,
        message: `Access denied. You do not have permission to ${permissionNames[permission] || permission}.`,
      });
    }

    next();
  };
};

/**
 * Require either Admin or creator of a resource.
 * Must be used AFTER requireRoomMember middleware.
 * creatorField specifies which field on the resource holds the creator's user ID.
 * 
 * Usage: Pass the resource through req.resource before this middleware.
 */
const requireAdminOrCreator = (req, res, next) => {
  if (!req.userRoom) {
    return res.status(403).json({
      success: false,
      message: 'Room membership not verified.',
    });
  }

  // Admins and super admins always have access
  if (req.userRoom.role === 'admin' || req.user.is_super_admin) {
    return next();
  }

  // Check if user is the creator of the resource
  if (req.resource && req.resource.created_by === req.user.id) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Access denied. Only admin or the creator can perform this action.',
  });
};

module.exports = {
  requireSuperAdmin,
  requireRoomMember,
  requireAdmin,
  requirePermission,
  requireAdminOrCreator,
};
