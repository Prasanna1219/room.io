/**
 * member.controller.js — Member management controller
 * 
 * Handles listing room members and updating individual permissions.
 */

const { UserRoom, User } = require('../models');

/**
 * GET /api/rooms/:id/members
 * Get all members of a room (active + pending for admin)
 */
const getMembers = async (req, res) => {
  try {
    const roomId = req.params.id;
    const isAdmin = req.userRoom.role === 'admin' || req.user.is_super_admin;

    // Active members — visible to everyone
    const activeMembers = await UserRoom.findAll({
      where: { room_id: roomId, status: 'active' },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone'],
        },
      ],
      order: [['joined_at', 'ASC']],
    });

    // Pending members — visible to admin only
    let pendingMembers = [];
    if (isAdmin) {
      pendingMembers = await UserRoom.findAll({
        where: { room_id: roomId, status: 'pending' },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email', 'phone'],
          },
        ],
        order: [['created_at', 'DESC']],
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        active: activeMembers.map((m) => ({
          id: m.user.id,
          name: m.user.name,
          email: m.user.email,
          phone: m.user.phone,
          role: m.role,
          can_add_spends: m.can_add_spends,
          can_create_category: m.can_create_category,
          can_view_all_spends: m.can_view_all_spends,
          joined_at: m.joined_at,
        })),
        pending: pendingMembers.map((m) => ({
          id: m.user.id,
          name: m.user.name,
          email: m.user.email,
          phone: m.user.phone,
          status: m.status,
          requested_at: m.created_at,
        })),
      },
    });
  } catch (error) {
    console.error('Get Members Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch members.',
    });
  }
};

/**
 * PUT /api/rooms/:id/members/:userId/permissions
 * Update permissions for a specific roommate (Admin only)
 */
const updatePermissions = async (req, res) => {
  try {
    const { id: roomId, userId } = req.params;
    const { can_add_spends, can_create_category, can_view_all_spends } = req.body;

    const userRoom = await UserRoom.findOne({
      where: { user_id: userId, room_id: roomId, status: 'active' },
    });

    if (!userRoom) {
      return res.status(404).json({
        success: false,
        message: 'Member not found in this room',
      });
    }

    // Cannot change permissions of an admin
    if (userRoom.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify permissions of an admin',
      });
    }

    // Update only the fields that are provided
    if (can_add_spends !== undefined) userRoom.can_add_spends = can_add_spends;
    if (can_create_category !== undefined) userRoom.can_create_category = can_create_category;
    if (can_view_all_spends !== undefined) userRoom.can_view_all_spends = can_view_all_spends;

    await userRoom.save();

    return res.status(200).json({
      success: true,
      message: 'Permissions updated successfully',
      data: {
        user_id: parseInt(userId),
        can_add_spends: userRoom.can_add_spends,
        can_create_category: userRoom.can_create_category,
        can_view_all_spends: userRoom.can_view_all_spends,
      },
    });
  } catch (error) {
    console.error('Update Permissions Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update permissions.',
    });
  }
};

module.exports = {
  getMembers,
  updatePermissions,
};
